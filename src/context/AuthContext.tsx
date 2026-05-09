import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  setMockAuth: (user: any, profile: UserProfile | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  setMockAuth: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      
      setUser(firebaseUser);
      
      if (!firebaseUser) {
        setUserProfile(null);
        setLoading(false);
        return;
      }


      setLoading(false);
      setTimeout(() => setLoading(false), 1000);

      // Listen to the user profile
      const userRef = doc(db, 'users', firebaseUser.uid);
      const unsubscribeProfile = onSnapshot(userRef, (docSnap) => {
        // If we have a firebase user but no doc, and it's anonymous, 
        // we might be in a mock session - don't clear the profile if it's already set to a demo user
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        } else if (!firebaseUser.isAnonymous) {
          setUserProfile(null);
        }
        setLoading(false);
      }, (error) => {
        console.error("Auth Loop Failure (Profile):", error);
        setLoading(false);
      });

      return () => unsubscribeProfile();
    });

    return () => unsubscribeAuth();
  }, []);

  const setMockAuth = (mockUser: any, mockProfile: UserProfile | null) => {
    setUser(mockUser);
    setUserProfile(mockProfile);
    setLoading(false);
  };

  const logout = async () => {
    await auth.signOut();
    setUser(null);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, setMockAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
