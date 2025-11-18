import { Connection, PublicKey } from '@solana/web3.js';
import { getAccount, getMint } from '@solana/spl-token';

const SOLANA_RPC = 'https://api.mainnet-beta.solana.com';
const PUMP_FUN_PROGRAM = 'pump.fun'; // Replace with actual Pump.fun program ID

interface TokenMetadata {
  name: string;
  symbol: string;
  description: string;
  image: string;
  twitter?: string;
  telegram?: string;
  website?: string;
  supply: number;
  decimals: number;
  holderCount?: number;
}

export async function fetchTokenMetadata(contractAddress: string): Promise<TokenMetadata | null> {
  try {
    const connection = new Connection(SOLANA_RPC, 'confirmed');
    const mintPublicKey = new PublicKey(contractAddress);
    
    // Fetch mint info
    const mintInfo = await getMint(connection, mintPublicKey);
    
    // Fetch metadata from Metaplex (standard Solana NFT/Token metadata)
    const metadataResponse = await fetch(
      `https://api.helius.xyz/v0/token-metadata?api-key=demo&mint=${contractAddress}`
    );
    
    if (!metadataResponse.ok) {
      console.error('Failed to fetch metadata from Helius');
      return null;
    }
    
    const metadata = await metadataResponse.json();
    
    // Parse metadata
    const tokenData: TokenMetadata = {
      name: metadata.onChainMetadata?.metadata?.data?.name || 'Unknown Token',
      symbol: metadata.onChainMetadata?.metadata?.data?.symbol || 'UNKNOWN',
      description: metadata.offChainMetadata?.description || '',
      image: metadata.offChainMetadata?.image || '',
      twitter: metadata.offChainMetadata?.external_url || metadata.offChainMetadata?.twitter,
      telegram: metadata.offChainMetadata?.telegram,
      website: metadata.offChainMetadata?.website,
      supply: Number(mintInfo.supply) / Math.pow(10, mintInfo.decimals),
      decimals: mintInfo.decimals,
    };
    
    // Fetch holder count (requires additional API call)
    try {
      const holderResponse = await fetch(
        `https://api.helius.xyz/v0/addresses/${contractAddress}/holders?api-key=demo`
      );
      if (holderResponse.ok) {
        const holders = await holderResponse.json();
        tokenData.holderCount = holders.total || 0;
      }
    } catch (e) {
      console.warn('Failed to fetch holder count:', e);
    }
    
    return tokenData;
  } catch (error) {
    console.error('Error fetching token metadata:', error);
    return null;
  }
}

export async function fetchTokenPrice(contractAddress: string): Promise<number | null> {
  try {
    // Fetch price from Jupiter aggregator or DexScreener
    const response = await fetch(
      `https://api.dexscreener.com/latest/dex/tokens/${contractAddress}`
    );
    
    if (!response.ok) return null;
    
    const data = await response.json();
    if (data.pairs && data.pairs.length > 0) {
      return parseFloat(data.pairs[0].priceUsd) || null;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching token price:', error);
    return null;
  }
}

export async function cloneTokenToModel(contractAddress: string) {
  const metadata = await fetchTokenMetadata(contractAddress);
  if (!metadata) {
    throw new Error('Failed to fetch token metadata');
  }
  
  const price = await fetchTokenPrice(contractAddress);
  
  // Generate slug from symbol
  const slug = metadata.symbol.toLowerCase().replace(/[^a-z0-9]/g, '-');
  
  // Create model data
  const modelData = {
    name: metadata.name,
    slug,
    bio: metadata.description,
    profileImage: metadata.image,
    coverImage: metadata.image,
    instagramHandle: metadata.twitter?.replace('https://twitter.com/', '') || null,
    tiktokHandle: metadata.telegram || null,
    chaturbateHandle: metadata.website || null,
    onlyfansHandle: null,
    fanslyHandle: null,
    tokenContract: contractAddress,
    tokenSymbol: metadata.symbol,
    tokenPrice: price,
    tokenHolders: metadata.holderCount,
    tokenSupply: metadata.supply,
  };
  
  return modelData;
}

// Background sync service
export async function syncTokenData(contractAddress: string) {
  const price = await fetchTokenPrice(contractAddress);
  const metadata = await fetchTokenMetadata(contractAddress);
  
  return {
    price,
    holderCount: metadata?.holderCount,
    supply: metadata?.supply,
    updatedAt: new Date(),
  };
}
