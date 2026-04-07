import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, where, orderBy, setDoc, getDoc,
  Timestamp, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'

// Settings
export async function getSettings() {
  const ref = doc(db, 'settings', 'config')
  const snap = await getDoc(ref)
  if (snap.exists()) return snap.data()
  return { pricePerKg: 1000 }
}

export async function saveSettings(data) {
  const ref = doc(db, 'settings', 'config')
  await setDoc(ref, data, { merge: true })
}

export function subscribeToSettings(callback) {
  const ref = doc(db, 'settings', 'config')
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) callback(snap.data())
    else callback({ pricePerKg: 1000 })
  })
}

// Entries
export async function addEntry(entryData) {
  const ref = collection(db, 'entries')
  const docRef = await addDoc(ref, {
    ...entryData,
    payments: entryData.payments || [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  })
  return docRef.id
}

export async function updateEntry(id, entryData) {
  const ref = doc(db, 'entries', id)
  await updateDoc(ref, {
    ...entryData,
    updatedAt: serverTimestamp()
  })
}

export async function deleteEntry(id) {
  const ref = doc(db, 'entries', id)
  await deleteDoc(ref)
}

export function subscribeToEntriesByDate(dateAD, callback) {
  const ref = collection(db, 'entries')
  const q = query(ref, where('date_ad', '==', dateAD), orderBy('createdAt', 'asc'))
  return onSnapshot(q, (snap) => {
    const entries = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    callback(entries)
  })
}

export function subscribeToAllEntries(callback) {
  const ref = collection(db, 'entries')
  const q = query(ref, orderBy('createdAt', 'asc'))
  return onSnapshot(q, (snap) => {
    const entries = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    callback(entries)
  })
}

export function subscribeToEntriesByDateRange(startAD, endAD, callback) {
  const ref = collection(db, 'entries')
  const q = query(
    ref,
    where('date_ad', '>=', startAD),
    where('date_ad', '<=', endAD),
    orderBy('date_ad', 'asc')
  )
  return onSnapshot(q, (snap) => {
    const entries = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    callback(entries)
  })
}
