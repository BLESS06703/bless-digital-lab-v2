
import { readFileSync } from 'node:fs'
import {
  after,
  before,
  test,
} from 'node:test'

import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing'

import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'

const PROJECT_ID = 'demo-bless-digital-lab'
const OWNER_EMAIL = 'blessingskaunda36@gmail.com'

let env

const verifiedUser = (uid, email) =>
  env.authenticatedContext(uid, {
    email,
    email_verified: true,
  }).firestore()

const unverifiedUser = (uid, email) =>
  env.authenticatedContext(uid, {
    email,
    email_verified: false,
  }).firestore()

const admin = () =>
  verifiedUser('owner-test-uid', OWNER_EMAIL)

async function seed(callback) {
  await env.withSecurityRulesDisabled(async context => {
    await callback(context.firestore())
  })
}

async function seedClient(uid, email) {
  await seed(async db => {
    await setDoc(doc(db, 'users', uid), {
      displayName: 'Test Client',
      email,
      createdAt: Timestamp.now(),
    })

    await setDoc(doc(db, 'emailReservations', email), {
      uid,
      email,
      createdAt: Timestamp.now(),
    })
  })
}

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  })
})

after(async () => {
  if (env) await env.cleanup()
})

test('unverified users cannot create profiles or reservations', async () => {
  const db = unverifiedUser('unverified-1', 'unverified@example.com')
  const batch = writeBatch(db)

  batch.set(doc(db, 'users', 'unverified-1'), {
    displayName: 'Unverified',
    email: 'unverified@example.com',
    createdAt: serverTimestamp(),
  })

  batch.set(doc(db, 'emailReservations', 'unverified@example.com'), {
    uid: 'unverified-1',
    email: 'unverified@example.com',
    createdAt: serverTimestamp(),
  })

  await assertFails(batch.commit())
})

test('verified users can create a profile and reservation atomically', async () => {
  const db = verifiedUser('client-1', 'client1@example.com')
  const batch = writeBatch(db)

  batch.set(doc(db, 'users', 'client-1'), {
    displayName: 'Client One',
    email: 'client1@example.com',
    createdAt: serverTimestamp(),
  })

  batch.set(doc(db, 'emailReservations', 'client1@example.com'), {
    uid: 'client-1',
    email: 'client1@example.com',
    createdAt: serverTimestamp(),
  })

  await assertSucceeds(batch.commit())
})

test('profile creation without an atomic reservation fails', async () => {
  const db = verifiedUser('client-2', 'client2@example.com')

  await assertFails(setDoc(doc(db, 'users', 'client-2'), {
    displayName: 'Client Two',
    email: 'client2@example.com',
    createdAt: serverTimestamp(),
  }))
})

test('a reserved email cannot be claimed by another UID', async () => {
  await seedClient('original-client', 'reserved@example.com')

  const db = verifiedUser('attacker-client', 'reserved@example.com')
  const batch = writeBatch(db)

  batch.set(doc(db, 'users', 'attacker-client'), {
    displayName: 'Attacker',
    email: 'reserved@example.com',
    createdAt: serverTimestamp(),
  })

  batch.set(doc(db, 'emailReservations', 'reserved@example.com'), {
    uid: 'attacker-client',
    email: 'reserved@example.com',
    createdAt: serverTimestamp(),
  })

  await assertFails(batch.commit())
})

test('clients cannot read another client profile', async () => {
  await seedClient('client-a', 'a@example.com')

  const db = verifiedUser('client-b', 'b@example.com')

  await assertFails(getDoc(doc(db, 'users', 'client-a')))
})

test('clients cannot update or delete their profiles', async () => {
  await seedClient('client-c', 'c@example.com')

  const db = verifiedUser('client-c', 'c@example.com')

  await assertFails(updateDoc(doc(db, 'users', 'client-c'), {
    displayName: 'Changed Name',
  }))

  await assertFails(deleteDoc(doc(db, 'users', 'client-c')))
})

test('clients can create their own quote requests', async () => {
  await seedClient('client-d', 'd@example.com')

  const db = verifiedUser('client-d', 'd@example.com')

  await assertSucceeds(setDoc(
    doc(collection(db, 'users', 'client-d', 'quoteRequests'), 'request-1'),
    {
      service: 'Website',
      budget: 'MWK 100000',
      details: 'Test request',
      status: 'Pending review',
      clientName: 'Client D',
      clientEmail: 'd@example.com',
      createdAt: serverTimestamp(),
    }
  ))
})

test('clients cannot issue quotations', async () => {
  await seedClient('client-e', 'e@example.com')

  const db = verifiedUser('client-e', 'e@example.com')

  await assertFails(setDoc(
    doc(db, 'users', 'client-e', 'quotes', 'quote-1'),
    {
      title: 'Unauthorized quote',
      status: 'Sent',
    }
  ))
})

test('admin can issue a quote and update its request atomically', async () => {
  await seedClient('client-f', 'f@example.com')

  await seed(async db => {
    await setDoc(
      doc(db, 'users', 'client-f', 'quoteRequests', 'request-1'),
      {
        service: 'Website',
        budget: 'MWK 100000',
        details: 'Website project',
        status: 'Pending review',
        clientEmail: 'f@example.com',
        createdAt: Timestamp.now(),
      }
    )
  })

  const db = admin()
  const batch = writeBatch(db)

  batch.set(doc(db, 'users', 'client-f', 'quotes', 'quote-1'), {
    title: 'Website quotation',
    service: 'Website',
    amount: 100000,
    total: 100000,
    status: 'Sent',
    validUntil: Timestamp.fromDate(
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    ),
    createdAt: serverTimestamp(),
  })

  batch.update(
    doc(db, 'users', 'client-f', 'quoteRequests', 'request-1'),
    {
      status: 'Quote issued',
      quoteIssuedAt: serverTimestamp(),
    }
  )

  await assertSucceeds(batch.commit())
})

test('clients can respond to a valid quotation', async () => {
  await seedClient('client-g', 'g@example.com')

  await seed(async db => {
    await setDoc(doc(db, 'users', 'client-g', 'quotes', 'quote-1'), {
      title: 'Test quotation',
      status: 'Sent',
      validUntil: Timestamp.fromDate(
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      ),
    })
  })

  const db = verifiedUser('client-g', 'g@example.com')

  await assertSucceeds(updateDoc(
    doc(db, 'users', 'client-g', 'quotes', 'quote-1'),
    {
      status: 'Accepted',
      respondedAt: serverTimestamp(),
    }
  ))
})

test('admin archive and audit records work atomically', async () => {
  await seedClient('client-h', 'h@example.com')

  const db = admin()
  const batch = writeBatch(db)
  const auditId = 'audit-archive-test'
  const timestamp = serverTimestamp()
  const reason = 'Security test archive'

  batch.update(doc(db, 'users', 'client-h'), {
    accountStatus: 'Archived',
    statusUpdatedAt: timestamp,
    archivedAt: timestamp,
    archivedBy: OWNER_EMAIL,
    archiveReason: reason,
    restoredAt: null,
    lastArchiveAuditId: auditId,
  })

  batch.set(doc(db, 'archiveAuditLogs', auditId), {
    targetUid: 'client-h',
    targetEmail: 'h@example.com',
    action: 'Archived',
    reason,
    performedBy: OWNER_EMAIL,
    createdAt: timestamp,
  })

  await assertSucceeds(batch.commit())
})

test('audit logs cannot be modified or deleted', async () => {
  await seed(db => setDoc(doc(db, 'archiveAuditLogs', 'locked-log'), {
    targetUid: 'some-client',
    targetEmail: 'client@example.com',
    action: 'Archived',
    reason: 'Test',
    performedBy: OWNER_EMAIL,
    createdAt: Timestamp.now(),
  }))

  const db = admin()

  await assertFails(updateDoc(
    doc(db, 'archiveAuditLogs', 'locked-log'),
    { reason: 'Tampered' }
  ))

  await assertFails(deleteDoc(
    doc(db, 'archiveAuditLogs', 'locked-log')
  ))
})

// ADDITIONAL SECURITY TESTS

test('ordinary users cannot impersonate the admin', async () => {
  await seedClient('client-security', 'security@example.com')

  const impostor = verifiedUser('owner-test-uid', 'attacker@example.com')

  await assertFails(
    getDoc(doc(impostor, 'archiveAuditLogs', 'locked-log'))
  )

  await assertFails(
    updateDoc(doc(impostor, 'users', 'client-security'), {
      accountStatus: 'Suspended',
      statusUpdatedAt: serverTimestamp(),
    })
  )

  const unverifiedOwner = unverifiedUser('owner-test-uid', OWNER_EMAIL)

  await assertFails(
    getDoc(doc(unverifiedOwner, 'archiveAuditLogs', 'locked-log'))
  )
})

test('email reservations cannot be modified or deleted by clients', async () => {
  await seedClient('client-reservation', 'reservation@example.com')

  const db = verifiedUser(
    'client-reservation',
    'reservation@example.com'
  )

  const reservationRef = doc(
    db,
    'emailReservations',
    'reservation@example.com'
  )

  await assertFails(
    updateDoc(reservationRef, { uid: 'another-user' })
  )

  await assertFails(deleteDoc(reservationRef))
})

test('clients cannot respond to expired quotations', async () => {
  await seedClient('client-expired', 'expired@example.com')

  await seed(db => setDoc(
    doc(db, 'users/client-expired/quotes/expired-quote'),
    {
      title: 'Expired test quote',
      status: 'Sent',
      validUntil: Timestamp.fromMillis(Date.now() - 60000),
      createdAt: Timestamp.now(),
    }
  ))

  const db = verifiedUser('client-expired', 'expired@example.com')

  await assertFails(
    updateDoc(doc(db, 'users/client-expired/quotes/expired-quote'), {
      status: 'Accepted',
      respondedAt: serverTimestamp(),
    })
  )

  await assertFails(
    updateDoc(doc(db, 'users/client-expired/quotes/expired-quote'), {
      status: 'Declined',
      respondedAt: serverTimestamp(),
    })
  )
})

test('admin can restore an archived client with an atomic audit record', async () => {
  await seed(db => setDoc(doc(db, 'users/client-restore'), {
    displayName: 'Restore Test Client',
    email: 'restore@example.com',
    createdAt: Timestamp.now(),
    accountStatus: 'Archived',
    archivedAt: Timestamp.now(),
    archivedBy: OWNER_EMAIL,
    archiveReason: 'Previous test archive',
    restoredAt: null,
    lastArchiveAuditId: 'previous-archive',
  }))

  const db = admin()
  const batch = writeBatch(db)
  const auditId = 'audit-restore-test'
  const timestamp = serverTimestamp()

  batch.update(doc(db, 'users/client-restore'), {
    accountStatus: 'Active',
    statusUpdatedAt: timestamp,
    archivedAt: null,
    archivedBy: null,
    archiveReason: null,
    restoredAt: timestamp,
    lastArchiveAuditId: auditId,
  })

  batch.set(doc(db, 'archiveAuditLogs', auditId), {
    targetUid: 'client-restore',
    targetEmail: 'restore@example.com',
    action: 'Restored',
    reason: 'Client restored',
    performedBy: OWNER_EMAIL,
    createdAt: timestamp,
  })

  await assertSucceeds(batch.commit())
})

test('clients can read only their own projects and invoices', async () => {
  await seed(async db => {
    await setDoc(doc(db, 'users/client-data-a/projects/project-1'), {
      name: 'Client A project',
    })

    await setDoc(doc(db, 'users/client-data-a/invoices/invoice-1'), {
      amount: 50000,
    })

    await setDoc(doc(db, 'users/client-data-b/projects/project-2'), {
      name: 'Client B project',
    })

    await setDoc(doc(db, 'users/client-data-b/invoices/invoice-2'), {
      amount: 75000,
    })
  })

  const clientA = verifiedUser('client-data-a', 'a@example.com')

  await assertSucceeds(
    getDoc(doc(clientA, 'users/client-data-a/projects/project-1'))
  )

  await assertSucceeds(
    getDoc(doc(clientA, 'users/client-data-a/invoices/invoice-1'))
  )

  await assertFails(
    getDoc(doc(clientA, 'users/client-data-b/projects/project-2'))
  )

  await assertFails(
    getDoc(doc(clientA, 'users/client-data-b/invoices/invoice-2'))
  )

  await assertFails(
    setDoc(doc(clientA, 'users/client-data-a/projects/unauthorized'), {
      name: 'Unauthorized project',
    })
  )

  await assertFails(
    setDoc(doc(clientA, 'users/client-data-a/invoices/unauthorized'), {
      amount: 1000,
    })
  )
})
