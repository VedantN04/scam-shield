/* Official-domain reference list for demo-time comparisons; review before production. */
export const brands = {
  "banks": [
    {
      "name": "State Bank of India",
      "officialDomains": [
        "sbi.co.in",
        "onlinesbi.sbi"
      ],
      "note": "Use the bank's official app or type its known domain yourself."
    },
    {
      "name": "HDFC Bank",
      "officialDomains": [
        "hdfcbank.com"
      ],
      "note": "Do not trust lookalike domains or links sent in unsolicited messages."
    },
    {
      "name": "ICICI Bank",
      "officialDomains": [
        "icicibank.com"
      ],
      "note": "Verify requests through official customer support."
    },
    {
      "name": "Axis Bank",
      "officialDomains": [
        "axisbank.com"
      ],
      "note": "Check the exact domain before signing in."
    },
    {
      "name": "Kotak Mahindra Bank",
      "officialDomains": [
        "kotak.com"
      ],
      "note": "Never share OTPs, PINs or passwords with callers."
    }
  ],
  "payments": [
    {
      "name": "Paytm",
      "officialDomains": [
        "paytm.com"
      ],
      "note": "Open the official app directly rather than following an unexpected message link."
    },
    {
      "name": "PhonePe",
      "officialDomains": [
        "phonepe.com"
      ],
      "note": "A UPI PIN is used to send money, not to receive a refund."
    },
    {
      "name": "Google Pay",
      "officialDomains": [
        "pay.google.com"
      ],
      "note": "Verify payment requests in the official app."
    }
  ],
  "global": [
    {"name":"PayPal","officialDomains":["paypal.com"],"note":"Log in only through paypal.com or the official app."},
    {"name":"Microsoft","officialDomains":["microsoft.com","live.com","office.com"],"note":"Microsoft never calls you about a virus or asks for remote access."},
    {"name":"Netflix","officialDomains":["netflix.com"],"note":"Update payment details only inside the Netflix app or netflix.com."},
    {"name":"Instagram","officialDomains":["instagram.com"],"note":"Instagram never asks you to verify your account through a DM link."}
  ],
  "travelTelecom": [
    {"name":"IRCTC","officialDomains":["irctc.co.in"],"note":"Book and get refunds only on irctc.co.in or the official app."},
    {"name":"Airtel","officialDomains":["airtel.in"],"note":"KYC and SIM changes happen only in the Airtel Thanks app or a store."}
  ],
  "commerce": [
    {
      "name": "Amazon India",
      "officialDomains": [
        "amazon.in"
      ],
      "note": "Check order and refund status inside the official app or website."
    },
    {
      "name": "Flipkart",
      "officialDomains": [
        "flipkart.com"
      ],
      "note": "Do not pay a separate fee to claim an unexpected prize or refund."
    }
  ],
  "government": [
    {
      "name": "India Post",
      "officialDomains": [
        "indiapost.gov.in"
      ],
      "note": "Verify parcel fees and delivery notices through official India Post channels."
    },
    {
      "name": "Income Tax Department",
      "officialDomains": [
        "incometax.gov.in"
      ],
      "note": "Check tax notices by signing in through the official portal."
    }
  ],
  "electricityBoards": [
    {
      "name": "MSEDCL / Mahavitaran",
      "officialDomains": [
        "mahadiscom.in"
      ],
      "note": "For Maharashtra electricity services, use the official Mahavitaran channels."
    },
    {
      "name": "BESCOM",
      "officialDomains": [
        "bescom.karnataka.gov.in"
      ],
      "note": "Use the official state electricity provider portal."
    },
    {
      "name": "TANGEDCO",
      "officialDomains": [
        "tangedco.org"
      ],
      "note": "Confirm billing notices through official provider channels."
    },
    {
      "name": "Tata Power",
      "officialDomains": [
        "tatapower.com"
      ],
      "note": "Check the correct regional service portal before paying."
    }
  ],
  "matchingGuidance": {
    "comparison": "Compare the registrable domain (eTLD+1) against this allowlist; do not use substring matching.",
    "caution": "A domain not listed here is not automatically fraudulent. Domains and brand services can change; refresh this list before production use.",
    "safety": "Never auto-open or fetch a user-submitted URL from the server. Treat all scan results as risk indicators."
  }
};

export default brands;
