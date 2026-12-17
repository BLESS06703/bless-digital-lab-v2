import {
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'
import { reload } from 'firebase/auth'
import { db } from './firebase'

export async function reserveVerifiedEmail(user) {
  if (!user) {
    throw new Error('Sign in before securing your email address.')
  }

  await reload(user)
  await user.getIdToken(true)

  if (!user.emailVerified || !user.email) {
    throw new Error('Verify your email address before securing your account.')
  }

  const email = user.email
  const uid = user.uid
  const reservationRef = doc(db, 'emailReservations', email)
  const profileRef = doc(db, 'users', uid)

  try {
    await runTransaction(db, async transaction => {
      const [reservation, profile] = await Promise.all([
        transaction.get(reservationRef),
        transaction.get(profileRef),
      ])

      if (reservation.exists() && reservation.data().uid !== uid) {
        throw new Error(
          'This email is permanently reserved to another client account. Contact Bless Digital Lab support.'
        )
      }

      if (profile.exists() && profile.data().email !== email) {
        throw new Error(
          'Your account profile does not match your verified email. Contact support.'
        )
      }

      if (!reservation.exists()) {
        transaction.set(reservationRef, {
          uid,
          email,
          createdAt: serverTimestamp(),
        })
      }

      if (!profile.exists()) {
        transaction.set(profileRef, {
          displayName: user.displayName || 'Client',
          email,
          createdAt: serverTimestamp(),
        })
      }
    })
  } catch (error) {
    if (
      error.message?.includes('permanently reserved') ||
      error.message?.includes('profile does not match')
    ) {
      throw error
    }

    console.error('Email reservation transaction failed:', error)
    throw new Error(
      'Your email reservation could not be secured. Check your connection and try again.',
      { cause: error }
    )
  }
}
