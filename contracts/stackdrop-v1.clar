;; StackDrop v1 - Social STX Airdrop Platform
;; Built for Stacks + WalletConnect Challenge #3

;; Constants
(define-constant CONTRACT_OWNER tx-sender)
(define-constant PLATFORM_FEE_BPS u100) ;; 1% fee (100 basis points)
(define-constant BASIS_POINTS u10000)
(define-constant BLOCKS_PER_WEEK u1008) ;; ~7 days at 10 min/block

;; Error codes
(define-constant ERR_UNAUTHORIZED (err u1))
(define-constant ERR_INVALID_AMOUNT (err u2))
(define-constant ERR_CAMPAIGN_NOT_FOUND (err u3))
(define-constant ERR_CAMPAIGN_EXPIRED (err u4))
(define-constant ERR_ALREADY_CLAIMED (err u5))
(define-constant ERR_NO_CLAIMS_REMAINING (err u6))
(define-constant ERR_INSUFFICIENT_BALANCE (err u7))
(define-constant ERR_CAMPAIGN_STILL_ACTIVE (err u8))
(define-constant ERR_TRANSFER_FAILED (err u9))
(define-constant ERR_INVALID_PARAMS (err u10))

;; Data variables
(define-data-var campaign-counter uint u0)
(define-data-var total-stx-distributed uint u0)
(define-data-var total-claims uint u0)

;; Data maps
(define-map campaigns
  { campaign-id: uint }
  {
    creator: principal,
    total-amount: uint,
    amount-per-claim: uint,
    max-claims: uint,
    current-claims: uint,
    created-at: uint,
    expires-at: uint,
    active: bool
  }
)

(define-map claims
  { campaign-id: uint, claimer: principal }
  { claimed-at: uint, amount: uint }
)

;; Read-only functions

(define-read-only (get-campaign (campaign-id uint))
  (map-get? campaigns { campaign-id: campaign-id })
)

(define-read-only (get-claim-status (campaign-id uint) (claimer principal))
  (map-get? claims { campaign-id: campaign-id, claimer: claimer })
)

(define-read-only (has-claimed (campaign-id uint) (claimer principal))
  (is-some (map-get? claims { campaign-id: campaign-id, claimer: claimer }))
)

(define-read-only (get-total-campaigns)
  (var-get campaign-counter)
)

(define-read-only (get-total-stx-distributed)
  (var-get total-stx-distributed)
)

(define-read-only (get-total-claims)
  (var-get total-claims)
)

(define-read-only (calculate-platform-fee (amount uint))
  (/ (* amount PLATFORM_FEE_BPS) BASIS_POINTS)
)

(define-read-only (is-campaign-expired (campaign-id uint))
  (match (map-get? campaigns { campaign-id: campaign-id })
    campaign (>= block-height (get expires-at campaign))
    true
  )
)

(define-read-only (get-campaign-stats (campaign-id uint))
  (match (map-get? campaigns { campaign-id: campaign-id })
    campaign 
    {
      total-amount: (get total-amount campaign),
      claimed: (* (get current-claims campaign) (get amount-per-claim campaign)),
      remaining: (- (get total-amount campaign) (* (get current-claims campaign) (get amount-per-claim campaign))),
      claims-count: (get current-claims campaign),
      max-claims: (get max-claims campaign),
      is-expired: (>= block-height (get expires-at campaign)),
      is-active: (get active campaign)
    }
    {
      total-amount: u0,
      claimed: u0,
      remaining: u0,
      claims-count: u0,
      max-claims: u0,
      is-expired: true,
      is-active: false
    }
  )
)

;; Public functions

(define-public (create-campaign 
  (total-amount uint)
  (amount-per-claim uint)
  (max-claims uint)
  (expires-in-blocks uint))
  (let
    (
      (campaign-id (+ (var-get campaign-counter) u1))
      (platform-fee (calculate-platform-fee total-amount))
      (total-cost (+ total-amount platform-fee))
      (expiry-blocks (if (> expires-in-blocks u0) expires-in-blocks BLOCKS_PER_WEEK))
      (expires-at (+ block-height expiry-blocks))
    )
    ;; Validate inputs
    (asserts! (> total-amount u0) ERR_INVALID_AMOUNT)
    (asserts! (> amount-per-claim u0) ERR_INVALID_AMOUNT)
    (asserts! (<= amount-per-claim total-amount) ERR_INVALID_PARAMS)
    
    ;; Transfer STX to contract (total + platform fee)
    (try! (stx-transfer? total-cost tx-sender (as-contract tx-sender)))
    
    ;; Store campaign data
    (map-set campaigns
      { campaign-id: campaign-id }
      {
        creator: tx-sender,
        total-amount: total-amount,
        amount-per-claim: amount-per-claim,
        max-claims: max-claims,
        current-claims: u0,
        created-at: block-height,
        expires-at: expires-at,
        active: true
      }
    )
    
    ;; Increment counter
    (var-set campaign-counter campaign-id)
    
    ;; Transfer platform fee to contract owner
    (try! (as-contract (stx-transfer? platform-fee tx-sender CONTRACT_OWNER)))
    
    (ok campaign-id)
  )
)

(define-public (claim-drop (campaign-id uint))
  (let
    (
      (campaign (unwrap! (map-get? campaigns { campaign-id: campaign-id }) ERR_CAMPAIGN_NOT_FOUND))
      (claimer tx-sender)
    )
    ;; Validate campaign is active
    (asserts! (get active campaign) ERR_CAMPAIGN_NOT_FOUND)
    
    ;; Check not expired
    (asserts! (< block-height (get expires-at campaign)) ERR_CAMPAIGN_EXPIRED)
    
    ;; Check hasn't already claimed
    (asserts! (is-none (map-get? claims { campaign-id: campaign-id, claimer: claimer })) ERR_ALREADY_CLAIMED)
    
    ;; Check claims remaining (if max-claims is set)
    (asserts! 
      (or 
        (is-eq (get max-claims campaign) u0)
        (< (get current-claims campaign) (get max-claims campaign))
      )
      ERR_NO_CLAIMS_REMAINING
    )
    
    ;; Check enough funds remaining
    (let
      (
        (amount-claimed (* (get current-claims campaign) (get amount-per-claim campaign)))
        (amount-remaining (- (get total-amount campaign) amount-claimed))
      )
      (asserts! (>= amount-remaining (get amount-per-claim campaign)) ERR_NO_CLAIMS_REMAINING)
      
      ;; Transfer STX to claimer
      (try! (as-contract (stx-transfer? (get amount-per-claim campaign) tx-sender claimer)))
      
      ;; Record claim
      (map-set claims
        { campaign-id: campaign-id, claimer: claimer }
        { claimed-at: block-height, amount: (get amount-per-claim campaign) }
      )
      
      ;; Update campaign stats
      (map-set campaigns
        { campaign-id: campaign-id }
        (merge campaign { current-claims: (+ (get current-claims campaign) u1) })
      )
      
      ;; Update global stats
      (var-set total-stx-distributed (+ (var-get total-stx-distributed) (get amount-per-claim campaign)))
      (var-set total-claims (+ (var-get total-claims) u1))
      
      (ok (get amount-per-claim campaign))
    )
  )
)

(define-public (refund-unclaimed (campaign-id uint))
  (let
    (
      (campaign (unwrap! (map-get? campaigns { campaign-id: campaign-id }) ERR_CAMPAIGN_NOT_FOUND))
      (caller tx-sender)
    )
    ;; Verify caller is campaign creator
    (asserts! (is-eq caller (get creator campaign)) ERR_UNAUTHORIZED)
    
    ;; Verify campaign has expired OR is still active for manual cancellation
    (asserts! (get active campaign) ERR_CAMPAIGN_NOT_FOUND)
    
    ;; Calculate unclaimed amount
    (let
      (
        (amount-claimed (* (get current-claims campaign) (get amount-per-claim campaign)))
        (amount-remaining (- (get total-amount campaign) amount-claimed))
      )
      ;; Ensure there's something to refund
      (asserts! (> amount-remaining u0) ERR_INVALID_AMOUNT)
      
      ;; Transfer unclaimed STX back to creator
      (try! (as-contract (stx-transfer? amount-remaining tx-sender caller)))
      
      ;; Mark campaign as inactive
      (map-set campaigns
        { campaign-id: campaign-id }
        (merge campaign { active: false })
      )
      
      (ok amount-remaining)
    )
  )
)

;; Admin function to cancel campaign (if needed for emergencies)
(define-public (admin-cancel-campaign (campaign-id uint))
  (let
    (
      (campaign (unwrap! (map-get? campaigns { campaign-id: campaign-id }) ERR_CAMPAIGN_NOT_FOUND))
    )
    ;; Only contract owner can call this
    (asserts! (is-eq tx-sender CONTRACT_OWNER) ERR_UNAUTHORIZED)
    
    ;; Mark campaign as inactive
    (map-set campaigns
      { campaign-id: campaign-id }
      (merge campaign { active: false })
    )
    
    (ok true)
  )
)
