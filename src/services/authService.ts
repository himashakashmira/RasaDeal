import {
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signOut,
    updateProfile
} from "firebase/auth"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { auth, db } from "../config/firebase"

export const getAuthErrorMessage = (error: any) => {
    const code = error?.code || ""
    switch (code) {
        case "auth/invalid-email":
            return "Please enter a valid email address."
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
            return "Invalid email or password."
        case "auth/email-already-in-use":
            return "An account with this email already exists."
        case "auth/weak-password":
            return "Password should be at least 6 characters."
        case "auth/network-request-failed":
            return "Network error. Please check your internet connection."
        default:
            return error?.message || "Something went wrong. Please try again."
    }
}

export const loginUser = async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
    return credential.user
}

export const registerUser = async (name: string, email: string, password: string) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
    await updateProfile(credential.user, { displayName: name.trim() })
    await setDoc(doc(db, "users", credential.user.uid), {
        name: name.trim(),
        phone: "",
        email: email.trim()
    })
    return credential.user
}

export const resetUserPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim())
}

export const saveUserProfile = async (name: string, phone: string) => {
    const user = auth.currentUser
    if (!user) return

    await updateProfile(user, { displayName: name.trim() })
    await setDoc(
        doc(db, "users", user.uid),
        {
            name: name.trim(),
            phone: phone.trim(),
            email: user.email
        },
        { merge: true }
    )
}

export const getUserProfile = async () => {
    const user = auth.currentUser
    if (!user) return null

    const snap = await getDoc(doc(db, "users", user.uid))
    return snap.exists() ? snap.data() : null
}

export const logoutUser = async () => {
    await signOut(auth)
}