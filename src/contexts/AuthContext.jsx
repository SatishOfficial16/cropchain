import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../config/firebase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState(null);

  // Initialize reCAPTCHA verifier for phone auth
  const initializeRecaptcha = () => {
    if (!recaptchaVerifier) {
      const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {
          console.log('reCAPTCHA solved');
        },
        'expired-callback': () => {
          console.log('reCAPTCHA expired');
        }
      });
      setRecaptchaVerifier(verifier);
      return verifier;
    }
    return recaptchaVerifier;
  };

  // Sign up with email and password
  const signUp = async (email, password, name, role) => {
    try {
      // Disable email verification for now
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update user profile with name
      await updateProfile(user, { displayName: name });
      
      // Save user data to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: name,
        email: email,
        role: role,
        createdAt: new Date().toISOString(),
        profileComplete: false
      });

      setUserRole(role);
      return { user, role };
    } catch (error) {
      throw error;
    }
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      
      // Get user role from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setUserRole(userData.role);
        return { user, role: userData.role };
      }
      
      throw new Error('User data not found');
    } catch (error) {
      throw error;
    }
  };

  // Sign in with Google
  const signInWithGoogle = async (role = 'consumer') => {
    try {
      // Clear any existing auth state
      await signOut(auth);
      
      // Store the role in localStorage before redirect
      localStorage.setItem('pendingUserRole', role);
      
      // Use redirect for better compatibility
      return await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      console.error('Google sign-in error:', error);
      throw error;
    }
  };

  // Sign in with phone number
  const signInWithPhone = async (phoneNumber) => {
    try {
      const verifier = initializeRecaptcha();
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      return confirmationResult;
    } catch (error) {
      throw error;
    }
  };

  // Verify phone OTP and complete signup
  const verifyPhoneOTP = async (confirmationResult, otp, name) => {
    try {
      const { user } = await confirmationResult.confirm(otp);
      
      // Update user profile with name
      await updateProfile(user, { displayName: name });
      
      // Save user data to Firestore (farmers only use phone auth)
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: name,
        phoneNumber: user.phoneNumber,
        role: 'farmer',
        createdAt: new Date().toISOString(),
        profileComplete: false
      });

      setUserRole('farmer');
      return { user, role: 'farmer' };
    } catch (error) {
      throw error;
    }
  };

  // Sign out
  const logout = async () => {
    try {
      await signOut(auth);
      setUserRole(null);
      if (recaptchaVerifier) {
        recaptchaVerifier.clear();
        setRecaptchaVerifier(null);
      }
    } catch (error) {
      throw error;
    }
  };

  // Get user data from Firestore
  const getUserData = async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return userDoc.data();
      }
      return null;
    } catch (error) {
      throw error;
    }
  };

  // Update user profile completion status
  const updateProfileCompletion = async (uid, profileData) => {
    try {
      await setDoc(doc(db, 'users', uid), {
        ...profileData,
        profileComplete: true,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      throw error;
    }
  };

  // Handle redirect result
  const handleRedirectResult = async () => {
    try {
      const result = await getRedirectResult(auth);
      if (result && result.user) {
        const user = result.user;
        
        // Check if user already exists
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        
        if (!userDoc.exists()) {
          // Get the pending role from localStorage
          const pendingRole = localStorage.getItem('pendingUserRole') || 'consumer';
          localStorage.removeItem('pendingUserRole');
          
          // New user - save to Firestore
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            name: user.displayName,
            email: user.email,
            role: pendingRole,
            createdAt: new Date().toISOString(),
            profileComplete: false,
            photoURL: user.photoURL
          });
          setUserRole(pendingRole);
          return { user, role: pendingRole, isNewUser: true };
        } else {
          // Existing user
          const userData = userDoc.data();
          setUserRole(userData.role);
          return { user, role: userData.role, isNewUser: false };
        }
      }
      return null;
    } catch (error) {
      console.error('Error handling redirect result:', error);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        // Get user role from Firestore
        try {
          const userData = await getUserData(user.uid);
          if (userData) {
            setUserRole(userData.role);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      } else {
        setCurrentUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    // Handle redirect result on app load
    handleRedirectResult();

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithPhone,
    verifyPhoneOTP,
    logout,
    getUserData,
    updateProfileCompletion,
    initializeRecaptcha,
    handleRedirectResult
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};