# PumpSluts.fun - Platform Architecture

## Overview

PumpSluts.fun is a gamified streaming platform that combines social media discovery mechanics, loot box systems, progressive content unlocks, and multi-currency monetization to create an engaging, dopamine-driven user experience.

## Core Mechanics

### 1. Loot Box System
Inspired by thepiggybank.co, the loot box system is the primary engagement driver:

- **Purchase Flow**: Users buy credits → Open loot boxes → Win rewards
- **Rarity Tiers**: Common (60%), Rare (25%), Epic (12%), Legendary (3%)
- **Reward Types**:
  - Model photo unlocks
  - Social media link reveals
  - Premium content access
  - Bonus credits
  - XP multipliers
  - Exclusive badges

### 2. Progressive Unlock System
Social media discovery is gamified through tiered unlocks:

- **Tier 1 (Free)**: Instagram, TikTok visible
- **Tier 2 (50 credits)**: Snapchat, Twitter unlocked
- **Tier 3 (150 credits)**: OnlyFans link revealed
- **Tier 4 (300 credits)**: Chaturbate, premium platforms
- **Tier 5 (500 credits)**: Direct contact methods

### 3. XP & Engagement Loop
Every action earns XP and drives progression:

- Open loot box: +10 XP
- Unlock social media: +25 XP
- Daily login: +5 XP
- Refer friend: +100 XP
- Watch live stream: +2 XP/minute
- Make donation: +50 XP per $10

### 4. Leaderboard System
Competitive ranking drives engagement:

- Global leaderboard (top 100)
- Weekly leaderboard (resets Monday)
- Model-specific leaderboards
- Rewards for top positions
- Exclusive badges for #1 spots

## Monetization Strategy

### Multi-Currency Support

**Cryptocurrency Wallets**:
- Solana: `7fsrr5dax7tnJvnqeFfZJL5kgbmqDdzKLMWT2UrWKycf`
- Ethereum: `0x5550edf4E8e87211a511722bD3B6bDfaA893129e`
- Sui: `0x83f3cf372b081cb314c27ddea8045059ec98b37bf4c8c9188b524e5f0109d3d6`
- Bitcoin Taproot: `bc1penk47mqvasa4gq9nkta5xfhde6wcjauc38p525fmnpwaw6kpjsaqhf8sut`
- Bitcoin Segwit: `bc1qghvm2cc3ep5pu8rddkge2xzd6szut2ynrjh2h3`

**Fiat Payment**:
- Stripe integration for credit card payments

### Revenue Streams

1. **Loot Box Sales**: Primary revenue driver
2. **Direct Donations**: To models via embedded buttons
3. **Premium Subscriptions**: Monthly access to all content
4. **Live Stream Tips**: Real-time donations during streams
5. **Referral Commissions**: Affiliate program for user growth

## UI/UX Design Principles

### Theme System
Three distinct visual themes that users can switch between:

**Theme 1: Cyberpunk Neon (Default)**
- Dark background with neon pink/cyan accents
- Glowing effects and particle animations
- High contrast, high energy
- Inspired by blade runner aesthetics

**Theme 2: Luxury Casino**
- Gold and black color scheme
- Elegant animations
- Premium feel with metallic accents
- Slot machine inspired interactions

**Theme 3: Minimal Modern**
- Clean white/light gray background
- Subtle gradients
- Smooth transitions
- Apple-inspired minimalism

### Animation Strategy
- Micro-interactions on every clickable element
- Loot box opening: 3-second anticipation animation
- Reward reveal: Confetti + sound effects
- Level up: Full-screen celebration
- Smooth page transitions with GSAP
- Parallax scrolling effects

### Mobile-First Approach
- Touch-optimized interactions
- Swipe gestures for navigation
- Bottom navigation bar
- Optimized for one-handed use
- Fast loading on 3G networks

## Technical Stack

### Frontend
- React 19 with TypeScript
- Tailwind CSS 4 with custom theme system
- Framer Motion for animations
- GSAP for complex animations
- Wouter for routing
- tRPC for type-safe API calls

### Backend
- Express 4 with tRPC 11
- Drizzle ORM with MySQL/TiDB
- Manus OAuth for authentication
- Stripe SDK for payments
- Web3 libraries for crypto wallets

### Infrastructure
- S3 for image storage
- CDN for static assets
- WebSocket for live features
- Redis for caching (future)

## Data Models

### Models Table
- id, name, displayName, emoji
- profileImage, coverImage
- bio, stats (followers, views)
- socialLinks (JSON with unlock tiers)
- isLive, streamUrl
- createdAt, updatedAt

### LootBoxes Table
- id, userId, boxType, rarity
- contents (JSON), isOpened
- openedAt, createdAt

### Unlocks Table
- id, userId, modelId, unlockType
- unlockedAt, creditsCost

### UserCredits Table
- id, userId, balance
- totalEarned, totalSpent
- lastPurchaseAt

### Leaderboard Table
- id, userId, xp, level, rank
- weeklyXP, weeklyRank
- badges (JSON array)
- updatedAt

## Security Considerations

- All payment processing server-side
- Wallet addresses validated before transactions
- Rate limiting on loot box openings
- Content moderation for uploaded images
- HTTPS only
- CSRF protection
- SQL injection prevention via Drizzle ORM

## Performance Targets

- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Lighthouse Score: > 90
- Core Web Vitals: All green
- Bundle size: < 500KB (gzipped)

## Future Enhancements

- Mobile app (React Native)
- NFT integration for exclusive content
- P2P trading of unlocked content
- Mini-games for bonus credits
- Social features (comments, likes)
- Model collaboration features
- Live streaming with interactive polls
- VR/AR experiences for premium users
