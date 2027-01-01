import { NavbarItems, Questions } from "@/interfaces";

export const NavbarData: NavbarItems[] = [
  {
    href: "/home",
    tags: "Home",
    style: undefined
  },
  {
    href: "/problems",
    tags: "Challenges",
    style: undefined
  },
  {
    href: "/paths",
    tags: "Learn",
    style: undefined
  },
  {
    href: "/leaderboard",
    tags: "Leaderboard",
    style: undefined
  },
  {
    href: "https://blog.flagforgectf.com",
    tags: "Blog",
    style: undefined
  },
];

// The footer columns; the header menu shows the same groups
export const siteLinks = [
  {
    title: "Practice",
    links: [
      { name: "Challenges", href: "/problems" },
      { name: "Learning paths", href: "/paths" },
      { name: "Learn GRC", href: "/learn-grc" },
      { name: "Archives", href: "/archives" },
      { name: "Event results", href: "/event-scoreboards" },
    ],
  },
  {
    title: "FlagForge",
    links: [
      { name: "About", href: "/about" },
      { name: "Resources", href: "/resources" },
      { name: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Licensing", href: "/licensing" },
      { name: "Privacy", href: "/privacy-policy" },
      { name: "Terms", href: "/terms-of-service" },
      { name: "Cookies", href: "/cookie-consent" },
    ],
  },
];

export const socialLinks = [
  { name: "LinkedIn", href: "https://www.linkedin.com/company/flagforge/" },
  { name: "GitHub", href: "https://github.com/FlagForgeCTF/" },
  { name: "Instagram", href: "https://www.instagram.com/flag.forge/" },
];

const ctfQuestions: Questions[] = [
  {
    title: "Reverse Engineering",
    description:
      "Reverse engineer the provided binary and find the hidden flag.",
    category: "Binary Exploitation",
    points: 300,
    flag: "REVERSE_FLAG",
    isSolved: false,
    done: false
  },
  {
    title: "Web Exploitation",
    description: "Find the vulnerability in the provided web to retrieve the flag.",
    category: "Web Security",
    points: 200,
    flag: "WEB_FLAG",
    isSolved: false,
    done: false
  },
  {
    title: "Forensics",
    description: "Analyze the provided image file to extract the hidden flag.",
    category: "Digital Forensics",
    points: 150,
    flag: "FORENSICS_FLAG",
    isSolved: false,
    done: false
  },
  {
    title: "Crypto Challenge",
    description: "Decrypt the provided ciphertext to reveal the flag.",
    category: "Cryptography",
    points: 250,
    flag: "CRYPTO_FLAG",
    isSolved: false,
    done: false
  },
  {
    title: "Steganography",
    description: "Identify and extract the hidden message from the provided image.",
    category: "Steganography",
    points: 200,
    flag: "STEGANOGRAPHY_FLAG",
    isSolved: false,
    done: false
  },
  {
    title: "Network Security",
    description: "Capture and analyze the network traffic to find the flag.",
    category: "Network Security",
    points: 300,
    flag: "NETWORK_FLAG",
    isSolved: false,
    done: false
  },
];


const dummyQuestions: Questions[] = ctfQuestions;


export default dummyQuestions;


export const initialQuestion: Questions = {
  title: "",
  description: "",
  category: "",
  points: 0,
  flag: "",
  isSolved: false,
  done: false
};
