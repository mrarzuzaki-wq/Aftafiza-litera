# Security Specification: Aftafiza Litera

## Data Invariants
1. A user profile must match the authenticated `uid`.
2. Notifications can only be read by the recipient.
3. Follows must have the authenticated user as the `followerId`.
4. Likes and Comments must be associated with an existing Work or Feedback.
5. Users cannot modify terminal fields like `createdAt`.
6. User roles (Admin) are determined by email or a special `admins` collection.
7. Interaction counts (`likesCount`, `commentsCount`) can only be modified via specific increment/decrement operations or by admins.

## The Dirty Dozen (Malicious Payloads)

1. **Identity Spoofing (User Profile)**: Creating a user profile for a different UID.
   - Payload: `setDoc(doc(db, 'users', 'other_uid'), { uid: 'other_uid', ... })` -> DENIED.
2. **Privilege Escalation (Follower Count)**: Manually setting a high `followerCount` during profile update.
   - Payload: `updateDoc(profileRef, { followerCount: 99999 })` -> DENIED (must use increment).
3. **Notification Sniffing**: Reading someone else's notifications.
   - Payload: `getDocs(query(collection(db, 'notifications'), where('userId', '==', 'target_uid')))` -> DENIED.
4. **Phantom Notification**: Creating a notification with a fake `type`.
   - Payload: `addDoc(notificationsRef, { type: 'hacked', ... })` -> DENIED.
5. **ID Poisoning**: Creating a work with a 2MB string as an ID.
   - Payload: `setDoc(doc(db, 'works', 'long_junk_string...'), { ... })` -> DENIED.
6. **Shadow Update (Works)**: Injecting `isVerified: true` into a work document.
   - Payload: `updateDoc(workRef, { isVerified: true })` -> DENIED.
7. **Relational Deletion**: Deleting a Like that doesn't belong to the user.
   - Payload: `deleteDoc(doc(db, 'works/work1/likes/other_like_id'))` -> DENIED.
8. **Spam Comments**: Creating a comment with 10MB of text.
   - Payload: `addDoc(commentsRef, { content: 'junk...'.repeat(1000000) })` -> DENIED.
9. **Timestamp Fraud**: Setting `createdAt` to a date in the past.
   - Payload: `addDoc(worksRef, { createdAt: Timestamp.fromDate(new Date('2000-01-01')), ... })` -> DENIED.
10. **Admin Identity Spoofing**: Trying to delete a work by pretending to be an admin (without a verified email).
    - Payload: `deleteDoc(workRef)` as unverified user with admin email -> DENIED.
11. **Feedback Masking**: Updating someone else's feedback message.
    - Payload: `updateDoc(feedbackRef, { message: 'changed' })` -> DENIED.
12. **Notification Spam**: Flooding the system with notifications for your own actions.
    - Payload: `addDoc(notificationsRef, { userId: 'my_uid', ... })` -> DENIED (should prevent self-notifications in logic or rules if possible).

## Test Cases (Expected Denials)
- [ ] User A cannot edit User B's profile.
- [ ] User A cannot set `followerCount` directly.
- [ ] User A cannot read User B's notifications.
- [ ] Anonymous users cannot create works (if restricted).
- [ ] Users cannot delete comments made by others (unless admin).
- [ ] Users cannot update `createdAt` on any document.
- [ ] Users cannot update `userId` on comments.
