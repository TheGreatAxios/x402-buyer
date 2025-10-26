import { createLocalWallet } from "@faremeter/wallet-evm";
import { createPaymentHandler } from "@faremeter/payment-evm/exact";
import { wrap as wrapFetch } from "@faremeter/fetch";
import { privateKeyToAccount } from "viem/accounts";
import { skaleBaseSepoliaTestnetV1 } from "./custom-chain";

const PRIVATE_KEY = process.env.PRIVATE_KEY;

if (!PRIVATE_KEY) {
  throw new Error("PRIVATE_KEY is not set");
}

const wallet = await createLocalWallet(
  skaleBaseSepoliaTestnetV1,
  PRIVATE_KEY,
);

const fetchWithPayer = wrapFetch(fetch, {
    handlers: [createPaymentHandler(wallet, {
      asset: {
          address: "0x61a26022927096f444994dA1e53F0FD9487EAfcf",
          contractName: "Axios USD",
          forwarder: "0x61a26022927096f444994dA1e53F0FD9487EAfcf",
          forwarderName: "Axios USD",
          forwarderVersion: "1"
      }
    })],
  });

const BASE_URL = "http://localhost:3000";

async function testEndpoint(endpoint: string, payload: any, description: string) {
  console.log(`\n🧪 Testing ${description}`);
  console.log(`📍 Endpoint: ${endpoint}`);
  console.log(`📤 Payload:`, JSON.stringify(payload, null, 2));

  try {
    const response = await fetchWithPayer(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const res = await response.json();
      console.log(`✅ Success:`, res);
    } else {
      console.log(`❌ Error: ${response.status} - ${response.statusText}`);
    }
  } catch (error: any) {
    console.error(`💥 Fetch failed:`, error?.response?.data?.error || error.message);
  }
}

async function main() {
  console.log("🚀 String Utils API Tester - Testing all endpoints with x402 payment flow\n");

  // Test all string utility endpoints
  await testEndpoint("/tools/reverse-string", { str: "Hello, world!" }, "Reverse String");
  await testEndpoint("/tools/snake-to-camel", { str: "snake_case_string" }, "Snake to Camel Case");
  await testEndpoint("/tools/camel-to-snake", { str: "camelCaseString" }, "Camel to Snake Case");
  await testEndpoint("/tools/to-uppercase", { str: "hello world" }, "To Uppercase");
  await testEndpoint("/tools/to-lowercase", { str: "HELLO WORLD" }, "To Lowercase");
  await testEndpoint("/tools/capitalize", { str: "hello world example" }, "Capitalize Words");
  await testEndpoint("/tools/capitalize-first-letter", { str: "hello world" }, "Capitalize First Letter");
  await testEndpoint("/tools/trim", { str: "  hello world  " }, "Trim Whitespace");
  await testEndpoint("/tools/contains", { str: "Hello World", substring: "world", caseSensitive: false }, "Contains Substring");
  await testEndpoint("/tools/replace-all", { str: "hello world hello", searchValue: "hello", replaceValue: "hi" }, "Replace All");
  await testEndpoint("/tools/count-occurences", { str: "banana", substring: "a", caseSensitive: false }, "Count Occurrences");
  await testEndpoint("/tools/starts-with", { str: "Hello World", prefix: "hello", caseSensitive: false }, "Starts With");
  await testEndpoint("/tools/ends-with", { str: "Hello World", suffix: "world", caseSensitive: false }, "Ends With");
  await testEndpoint("/tools/substring", { str: "Hello World", startIndex: 0, endIndex: 5 }, "Substring");
  await testEndpoint("/tools/remove-non-alphanumeric", { str: "Hello, World! 123" }, "Remove Non-Alphanumeric");
  await testEndpoint("/tools/normalize-whitespace", { str: "  Hello   World  " }, "Normalize Whitespace");
  await testEndpoint("/tools/length", { str: "Hello World" }, "String Length");
  await testEndpoint("/tools/truncate", { str: "This is a very long string that should be truncated", maxLength: 20, suffix: "..." }, "Truncate String");
  await testEndpoint("/tools/slugify", { str: "Hello World! Special @#$ Characters!" }, "Slugify String");
  await testEndpoint("/tools/is-palindrome", { str: "racecar", strict: false }, "Is Palindrome");
  await testEndpoint("/tools/repeat", { str: "Hi", times: 3 }, "Repeat String");

  console.log("\n🎉 All endpoints tested!");
}

main();
