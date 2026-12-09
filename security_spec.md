# Security Specification — THE BOOKING RANTHAMBORE

## 1. Data Invariants

1. **RBAC Isolation**: Only verified admins (bootstrapped owner email `ff9785ff@gmail.com` with `email_verified == true`, or users with an explicit `/admins/{uid}` document and `email_verified == true`) may read or mutate admin collections (`/admins`, `/rate_audit_logs`, `/booking_enquiries`) or modify `/site_settings` and `/safari_rates`.
2. **Zero Self-Assigned Privileges**: Non-admin signed-in users cannot create or modify `/admins/{uid}` to escalate privileges.
3. **PII Isolation**: `/booking_enquiries` contains visitor names and WhatsApp/callback numbers. Public visitors can only `create` a validated enquiry with initial status `'New enquiry'` and empty official confirmation fields. Public visitors and non-admin authenticated users are strictly denied `get`, `list`, `update`, and `delete` on `/booking_enquiries`.
4. **Vehicle Capacity Enforcement**: A `gypsy` booking or rate must enforce `maxGuests == 6` / `guests <= 6`; a `canter` booking or rate must enforce `maxGuests == 20` / `guests <= 20`.
5. **Permit Confirmation Integrity**: No enquiry can transition to `'Permit confirmed'` unless `officialConfirmationRef` has length 4..120 AND `officialPermitIssuedDate` matches `YYYY-MM-DD`.
6. **Transparent Rate Math & Source Attribution**: Every `/safari_rates` record must have an `https://` `sourceUrl`, `validFrom`, `validUntil`, `lastVerifiedDate`, non-negative charges, and `totalPayable == officialPermitCharge + serviceCharge`.
7. **Immutable Audit Trail**: `/rate_audit_logs` permits admin-only `get`, `list`, and `create` (with `changedByUid == request.auth.uid` and `createdAt == request.time`). Updates and deletes on audit logs are unconditionally denied.
8. **Strict Timestamps & Schema Closure**: All `createdAt` and `updatedAt` timestamps must equal `request.time`. All documents reject unknown ("shadow") fields via `hasOnly()`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Unverified Admin Email Spoof**: Signed-in caller with `email: 'ff9785ff@gmail.com'` and `email_verified: false` attempts to read `/booking_enquiries`. Expected: `PERMISSION_DENIED`.
2. **Self-Privilege Escalation**: Non-admin authenticated user attempts `create` on `/admins/{theirUid}` with `{ role: 'admin' }`. Expected: `PERMISSION_DENIED`.
3. **Public PII Scraping (`list`)**: Unauthenticated visitor attempts `list` on `/booking_enquiries`. Expected: `PERMISSION_DENIED`.
4. **Non-Admin PII Read (`get`)**: Signed-in non-admin user attempts `get` on `/booking_enquiries/enq_1`. Expected: `PERMISSION_DENIED`.
5. **Public Fake Permit Creation**: Public visitor attempts `create` on `/booking_enquiries/enq_fake` with `status: 'Permit confirmed'` and `officialConfirmationRef: 'FAKE-123'`. Expected: `PERMISSION_DENIED`.
6. **Admin Unverified Permit Confirmation**: Admin attempts `update` on `/booking_enquiries/enq_1` setting `status: 'Permit confirmed'` with `officialConfirmationRef: ''`. Expected: `PERMISSION_DENIED`.
7. **Gypsy Capacity Overflow**: Public visitor attempts `create` on `/booking_enquiries/enq_2` with `vehicleType: 'gypsy'` and `guests: 7`. Expected: `PERMISSION_DENIED`.
8. **Shadow Field Injection on Enquiry**: Public visitor submits a valid enquiry payload plus an extra field `{ isPaid: true }`. Expected: `PERMISSION_DENIED`.
9. **Rate Math Tampering**: Admin attempts to save a rate card with `officialPermitCharge: 2000`, `serviceCharge: 500`, `totalPayable: 1000`. Expected: `PERMISSION_DENIED`.
10. **Non-HTTPS Rate Source URL**: Admin attempts to save a rate card with `sourceUrl: 'javascript:alert(1)'`. Expected: `PERMISSION_DENIED`.
11. **Audit Trail Tampering**: Admin attempts `update` or `delete` on `/rate_audit_logs/log_1`. Expected: `PERMISSION_DENIED`.
12. **Path ID Poisoning / Backdated Timestamp**: Visitor attempts `create` on `/booking_enquiries/bad id with spaces!!!` or supplies a client-backdated `createdAt` not equal to `request.time`. Expected: `PERMISSION_DENIED`.
