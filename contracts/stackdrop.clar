;; StackDrop - Viral STX Airdrop Distribution Platform
;; Enables creators to distribute STX rewards with referral incentives

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u100))
(define-constant err-not-found (err u101))
(define-constant err-already-claimed (err u102))
(define-constant err-drop-inactive (err u103))
(define-constant err-drop-expired (err u104))
(define-constant err-max-claims-reached (err u105))
(define-constant err-insufficient-balance (err u106))
(define-constant err-invalid-referrer (err u107))
(define-constant err-cannot-cancel (err u108))

;; Data Variables
(define-data-var drop-nonce uint u0)

;; Data Maps
(define-map drops
  {drop-id: uint}
  {
    creator: principal,
    total-amount: uint,
    amount-per-claim: uint,
    max-claims: uint,
    claimed-count: uint,
    referral-bonus-percent: uint,
    expiry-block: uint,
    active: bool
  }
)

(define-map claims
  {drop-id: uint, claimer: principal}
  {
    claimed: bool,
    amount: uint,
    claimed-at-block: uint,
    referrer: (optional principal)
  }
)

(define-map referral-earnings
  {drop-id: uint, referrer: principal}
  {
    total-referrals: uint,
    total-earned: uint
  }
)

;; Read-only functions

(define-read-only (get-drop (drop-id uint))
  (map-get? drops {drop-id: drop-id})
)

(define-read-only (get-claim-status (drop-id uint) (claimer principal))
  (map-get? claims {drop-id: drop-id, claimer: claimer})
)

(define-read-only (get-referral-stats (drop-id uint) (referrer principal))
  (map-get? referral-earnings {drop-id: drop-id, referrer: referrer})
)

(define-read-only (has-claimed (drop-id uint) (claimer principal))
  (is-some (map-get? claims {drop-id: drop-id, claimer: claimer}))
)

(define-read-only (get-drop-nonce)
  (ok (var-get drop-nonce))
)

;; Public functions

(define-public (create-drop 
  (amount-per-claim uint)
  (max-claims uint)
  (referral-bonus-percent uint)
  (expiry-blocks uint))
  (let
    (
      (drop-id (var-get drop-nonce))
      (total-amount (* amount-per-claim max-claims))
      (expiry-block (+ block-height expiry-blocks))
    )
    ;; Validate inputs
    (asserts! (> amount-per-claim u0) (err u109))
    (asserts! (> max-claims u0) (err u110))
    (asserts! (<= referral-bonus-percent u20) (err u111)) ;; Max 20% bonus
    (asserts! (> expiry-blocks u0) (err u112))
    
    ;; Transfer STX from creator to contract
    (try! (stx-transfer? total-amount tx-sender (as-contract tx-sender)))
    
    ;; Store drop data
    (map-set drops
      {drop-id: drop-id}
      {
        creator: tx-sender,
        total-amount: total-amount,
        amount-per-claim: amount-per-claim,
        max-claims: max-claims,
        claimed-count: u0,
        referral-bonus-percent: referral-bonus-percent,
        expiry-block: expiry-block,
        active: true
      }
    )
    
    ;; Increment nonce
    (var-set drop-nonce (+ drop-id u1))
    
    (ok drop-id)
  )
)

(define-public (claim-from-drop (drop-id uint) (referrer (optional principal)))
  (let
    (
      (drop (unwrap! (map-get? drops {drop-id: drop-id}) err-not-found))
      (claimer tx-sender)
      (amount-per-claim (get amount-per-claim drop))
      (claimed-count (get claimed-count drop))
      (max-claims (get max-claims drop))
      (referral-bonus-percent (get referral-bonus-percent drop))
    )
    ;; Validate drop is active
    (asserts! (get active drop) err-drop-inactive)
    
    ;; Validate not expired
    (asserts! (< block-height (get expiry-block drop)) err-drop-expired)
    
    ;; Validate not already claimed
    (asserts! (not (has-claimed drop-id claimer)) err-already-claimed)
    
    ;; Validate max claims not reached
    (asserts! (< claimed-count max-claims) err-max-claims-reached)
    
    ;; Validate referrer (can't refer yourself, must be valid principal)
    (match referrer
      ref-principal 
        (asserts! (not (is-eq ref-principal claimer)) err-invalid-referrer)
      true
    )
    
    ;; Transfer STX to claimer
    (try! (as-contract (stx-transfer? amount-per-claim tx-sender claimer)))
    
    ;; Record claim
    (map-set claims
      {drop-id: drop-id, claimer: claimer}
      {
        claimed: true,
        amount: amount-per-claim,
        claimed-at-block: block-height,
        referrer: referrer
      }
    )
    
    ;; Handle referral bonus if referrer provided
    (match referrer
      ref-principal
        (begin
          (let
            (
              (bonus-amount (/ (* amount-per-claim referral-bonus-percent) u100))
              (existing-stats (default-to 
                {total-referrals: u0, total-earned: u0}
                (map-get? referral-earnings {drop-id: drop-id, referrer: ref-principal})
              ))
            )
            ;; Transfer bonus to referrer
            (try! (as-contract (stx-transfer? bonus-amount tx-sender ref-principal)))
            
            ;; Update referral stats
            (map-set referral-earnings
              {drop-id: drop-id, referrer: ref-principal}
              {
                total-referrals: (+ (get total-referrals existing-stats) u1),
                total-earned: (+ (get total-earned existing-stats) bonus-amount)
              }
            )
          )
        )
      true
    )
    
    ;; Update claimed count
    (map-set drops
      {drop-id: drop-id}
      (merge drop {claimed-count: (+ claimed-count u1)})
    )
    
    (ok true)
  )
)

(define-public (refund-unclaimed (drop-id uint))
  (let
    (
      (drop (unwrap! (map-get? drops {drop-id: drop-id}) err-not-found))
      (creator (get creator drop))
      (claimed-count (get claimed-count drop))
      (max-claims (get max-claims drop))
      (amount-per-claim (get amount-per-claim drop))
      (unclaimed-count (- max-claims claimed-count))
      (refund-amount (* unclaimed-count amount-per-claim))
    )
    ;; Only creator can refund
    (asserts! (is-eq tx-sender creator) err-owner-only)
    
    ;; Must be expired
    (asserts! (>= block-height (get expiry-block drop)) err-drop-expired)
    
    ;; Must have unclaimed amount
    (asserts! (> unclaimed-count u0) (err u113))
    
    ;; Transfer unclaimed STX back to creator
    (try! (as-contract (stx-transfer? refund-amount tx-sender creator)))
    
    ;; Mark as inactive
    (map-set drops
      {drop-id: drop-id}
      (merge drop {active: false})
    )
    
    (ok refund-amount)
  )
)

(define-public (cancel-drop (drop-id uint))
  (let
    (
      (drop (unwrap! (map-get? drops {drop-id: drop-id}) err-not-found))
      (creator (get creator drop))
      (claimed-count (get claimed-count drop))
      (total-amount (get total-amount drop))
    )
    ;; Only creator can cancel
    (asserts! (is-eq tx-sender creator) err-owner-only)
    
    ;; Can only cancel if no claims yet
    (asserts! (is-eq claimed-count u0) err-cannot-cancel)
    
    ;; Transfer full amount back to creator
    (try! (as-contract (stx-transfer? total-amount tx-sender creator)))
    
    ;; Mark as inactive
    (map-set drops
      {drop-id: drop-id}
      (merge drop {active: false})
    )
    
    (ok total-amount)
  )
)
