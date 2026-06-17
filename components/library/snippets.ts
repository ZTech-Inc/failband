// components/library/snippets.ts
//
// Library-local copyable snippets: the minimal band-definition config and the
// three per-SDK drop-in adapter teasers (ethers.js / viem / web3.py). These are
// the "teaser" snippets briefs/library.md section 10 leaves to the craft runner,
// kept short and idiomatic per SDK and consistent with the routing canon and the
// fuller configs in /docs. Owned by craft-library; the shared install lines
// (npm i failband / pip install failband) come from the adapter's
// listCodeSnippets() (install-npm / install-pip), so they are not duplicated
// here. The provider set, keys/weights, and health-check settings match the
// canon (Alchemy, dRPC, Grove, self-hosted Hetzner; rank by block > latency >
// cost).

import type { HighlightLang } from "./highlight";

export interface LibrarySnippet {
  id: string;
  /** Stamped header label (filename or shell). */
  filename?: string;
  lang: HighlightLang;
  code: string;
  /** A short copy-control label, e.g. "Copy config". */
  copyLabel: string;
}

// The minimal band-definition config: a real, idiomatic, copyable list of
// providers with keys, weights, and health-check settings. The three install
// lines plus this config genuinely get a reader from zero to a configured band.
export const bandConfigSnippet: LibrarySnippet = {
  id: "band-min",
  filename: "band.ts",
  lang: "typescript",
  copyLabel: "Copy config",
  code: `import { createBand } from "failband";

// A failover band: every read falls back across these providers,
// ranked by highest block height, then lowest latency, then cost.
export const band = createBand({
  providers: [
    {
      id: "self-hosted",
      url: "http://10.0.0.4:8545", // your node: highest block, $0/req
      keys: [],
      weight: 4,
    },
    {
      id: "alchemy",
      url: "https://eth-mainnet.g.alchemy.com/v2/",
      keys: [process.env.ALCHEMY_KEY_A!, process.env.ALCHEMY_KEY_B!], // rotated
      weight: 3,
    },
    {
      id: "drpc",
      url: "https://lb.drpc.org/ogrpc?network=ethereum&dkey=",
      keys: [process.env.DRPC_KEY!],
      weight: 2,
    },
  ],
  healthCheck: {
    interval: 10_000,        // probe every 10s
    timeout: 3_000,          // a provider slower than this is degraded
    blockLagThreshold: 3,    // eject if more than 3 blocks behind the leader
    ejectAfter: 3,           // consecutive 429s / timeouts before eject
  },
});`,
};

// ethers.js: a drop-in FallbackProvider-shaped wrapper. Call sites do not change.
export const ethersSnippet: LibrarySnippet = {
  id: "sdk-ethers",
  filename: "provider.ts",
  lang: "typescript",
  copyLabel: "Copy adapter",
  code: `import { FailbandProvider } from "failband/ethers";
import { band } from "./band";

// FallbackProvider-shaped: your existing call sites stay exactly the same.
export const provider = new FailbandProvider(band);

const block = await provider.getBlockNumber();
const bal = await provider.getBalance("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045");`,
};

// viem: a custom transport wrapping the band behind viem's transport API.
export const viemSnippet: LibrarySnippet = {
  id: "sdk-viem",
  filename: "client.ts",
  lang: "typescript",
  copyLabel: "Copy adapter",
  code: `import { createPublicClient } from "viem";
import { mainnet } from "viem/chains";
import { failbandTransport } from "failband/viem";
import { band } from "./band";

// A custom transport: createPublicClient does not change.
export const client = createPublicClient({
  chain: mainnet,
  transport: failbandTransport(band),
});

const block = await client.getBlockNumber();`,
};

// web3.py: a middleware injected into a Web3 provider stack.
export const web3pySnippet: LibrarySnippet = {
  id: "sdk-web3py",
  filename: "client.py",
  lang: "python",
  copyLabel: "Copy adapter",
  code: `from web3 import Web3
from failband.web3py import FailbandMiddleware, band

# Inject the band as middleware: your existing call sites stay the same.
w3 = Web3()
w3.middleware_onion.inject(FailbandMiddleware(band), layer=0)

block = w3.eth.block_number`,
};

// The supported-SDK metadata: name, the "keeps your call sites" line, the tab
// label, the teaser snippet, and the full-guide href.
export interface SdkEntry {
  id: string;
  name: string;
  tagline: string;
  guideHref: string;
  snippet: LibrarySnippet;
}

export const sdks: SdkEntry[] = [
  {
    id: "ethers",
    name: "ethers.js",
    tagline:
      "Drop in a FallbackProvider-shaped client. Your call sites keep working, they just get resilient.",
    guideHref: "/docs/ethers",
    snippet: ethersSnippet,
  },
  {
    id: "viem",
    name: "viem",
    tagline:
      "A custom transport behind viem's transport API. Your createPublicClient does not change.",
    guideHref: "/docs/viem",
    snippet: viemSnippet,
  },
  {
    id: "web3py",
    name: "web3.py",
    tagline:
      "A middleware injected into your Web3 stack. Point it at the band and keep your existing setup.",
    guideHref: "/docs/web3py",
    snippet: web3pySnippet,
  },
];
