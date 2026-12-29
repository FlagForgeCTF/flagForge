/**
 * Seed script: inserts the "Reverse Engineering 101" learning path.
 * Run once:  npx tsx scripts/seed-re101.ts
 */
import mongoose from "mongoose";
import "dotenv/config";

const MONGO_URI = process.env.MONGODB_URI ?? process.env.MONGO_URI ?? "";
if (!MONGO_URI) {
  console.error("Set MONGODB_URI in .env");
  process.exit(1);
}

const sectionSchema = new mongoose.Schema(
  { title: { type: String, required: true }, body: { type: String, required: true } },
  { _id: false },
);
const pathSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true, maxlength: 2000 },
    difficulty: { type: String, default: "Easy" },
    challenges: [{ type: mongoose.Schema.Types.ObjectId }],
    sections: [sectionSchema],
    createdBy: { type: String, required: true },
  },
  { timestamps: true },
);
const PathModel = mongoose.models.Path || mongoose.model("Path", pathSchema);

const sections = [
  {
    title: "Introduction",
    body: `This workshop provides the fundamentals of reversing engineering (RE) Windows malware using a hands-on experience with RE tools and techniques. You will be introduced to RE terms and processes, followed by creating a basic x86 assembly program, and reviewing RE tools and malware techniques. The course will conclude by participants performing hands-on malware analysis that consists of Triage, Static, and Dynamic analysis.

What you'll do:
- Setting up a safe virtual malware analysis environment
- Going over operating system and assembly concepts
- Typical Attack Flow, Malware Classes, and Malware techniques
- Disassembler, Debuggers, & Information Gathering
- Narrow down specific information and indicators before moving on to deeper static and dynamic analysis
- How to jump into code in static disassembly then rename and comment on interesting assembly routines that you will debug
- Deeper analysis of the program to understand hidden functionality not understood statically

What you'll need:
- At least 8 GB of RAM
- At least 40 GB of storage
- Internet connection`,
  },
  {
    title: "What is a Reverse Engineer",
    body: `Reverse Engineering is "the process of extracting knowledge or design information from anything man-made and re-producing it or re-producing anything based on the extracted information."

What does it mean to be a reverse engineer?
- Take things apart to figure out how it works
- Love puzzle solving
- Develop experiments and tools
- Think outside the box
- Constantly learn new things

Game Plan:
- Determine what are the goals
- Get to just what you need, or know enough to recreate it
- Use reconnaissance and triage skills to determine a target starting point
- Work step by step to get to your goals
- Record your findings through the analysis

Analysis Flow for Malware Analysis:
1. Setup a baseline analysis environment
2. Triage to determine a starting point
3. Static Analysis - Get a sense of where everything is before debugging
4. Dynamic Analysis - Determine behaviors that can't be understood by static analysis
5. Manual Debugging - Stepping through the program to navigate to your goals`,
  },
  {
    title: "Environment Setup",
    body: `In this section you will be setting up a safe virtual malware analysis environment. The virtual machine (VM) that you will be running the malware on should not have internet access nor network share access to the host system. This VM will be designated as the Victim VM. The Sniffer VM will have a passive role in serving and monitoring the internet traffic of the Victim VM.

Installing VirtualBox:
Download VirtualBox for your OS from virtualbox.org.

Victim VM:
- OS: Windows 10, Intel 64bit
- Username: Victim / Password: re1012019
- IP: 10.10.10.111 / Gateway: 10.10.10.112
- Zip size 12G, Final size required 23G

Sniffer VM:
- OS: Lubuntu 18.04 LTS, Intel 64bit
- Username: Sniffer / Password: re1012019
- IP: 10.10.10.112 / Gateway: 10.10.10.112
- Zip size 2.5G, Final size required 7G

Post Install Instructions:
1. Install VirtualBox Guest Additions CD on both VMs
2. Victim VM: Devices > Drag and Drop > Bidirectional
3. Victim VM: Devices > Shared Clipboard > Bidirectional
4. Both VMs: Network Settings > Attached to Internal Network, name "re101net"
5. Run both VMs and take a snapshot named "Clean"
6. Victim VM: Disable Windows Defender Real Time Protection
7. Sniffer VM: Ensure inetsim is running (ps -ef | grep inetsim)
8. Victim VM: Test connection with "ping 10.10.10.112"
9. Sniffer VM: Set up shared folder with host`,
  },
  {
    title: "Anatomy of a Windows PE C Program",
    body: `Typical Windows programs are in the Portable Executable (PE) Format. It's portable because it contains information, resources, and references to dynamic-linked libraries (DLL) that allows Windows to load and execute the machine code.

Windows Architecture:
- User-mode: an application starts a user-mode process with its own private virtual address space and handle table
- Kernel mode: applications share virtual address space

PE Header:
The PE header provides information to the operating system on how to map the file into memory. The executable code has designated regions that require different memory protection (RWX): Read, Write, Execute.

Memory Layout:
- Stack: region of memory added or removed using "last-in-first-out" (LIFO) procedure
- Heap: region for dynamic memory allocation
- Program Image: The PE executable code placed into memory
- DLLs: Loaded DLL images referenced by the PE
- TEB: Thread Environment Block stores information about current running thread(s)
- PEB: Process Environment Block stores information about loaded modules and processes

The Stack:
- Data is either pushed onto or popped off of the stack
- EBP (Base Pointer) is the register used to store references in the stack frame`,
  },
  {
    title: "X86 Assembly Language",
    body: `The C programming language is a high level language interpreted by the compiler that converts code into machine instructions called assembly language. By using a disassembler tool we can get the assembly language of a compiled C program.

The x86 architecture is little-endian, meaning multi-byte values are written least significant byte first.

Opcodes and Instructions:
Three categories: Data Movement/Access, Arithmetic/Logic, Control-Flow

Common Instructions:
- mov, lea (data movement/access)
- add, sub (arithmetic)
- or, and, xor (logic)
- shr, shl, ror, rol (logic)
- jmp, jne, jnz, jnb (control flow)
- push, pop, call, leave, enter, ret (control flow)

General-Purpose Registers:
EAX (Accumulator), EBX (Base), ECX (Counter), EDX (Data), ESI (Source Index), EDI (Destination Index), EBP (Base Pointer), ESP (Stack Pointer)

Instruction Pointer:
EIP contains the address of the next instruction to be executed.

EFLAGS Registers:
CF (Carry), PF (Parity), AF (Adjust), ZF (Zero), SF (Sign), TF (Trap), IF (Interruption), DF (Direction), OF (Overflow)

Calling a Function:
Arguments are pushed onto the stack before the function is called. Local variables are allocated on the stack within the function's frame.`,
  },
  {
    title: "Typical Attack Flow",
    body: `Malware Classes:
- Virus: Code that propagates across systems with user intervention
- Worm: Code that self-propagates without user intervention
- Bot: Automated process that interacts with network services
- Trojan: Malware disguised as legitimate software
- Ransomware: Holds victim's data hostage by cryptography
- Rootkit: Masks its existence or other software's existence
- Backdoor: Enables remote attacker access to compromised computer
- RAT: Remote Access Trojan, similar to a backdoor
- Info Stealer: Steals passwords or personal data
- Dropper/Downloader: Designed to install or download malware
- Adware: Renders advertisements for revenue
- PUP/PUA: Potentially Unwanted Program

Malware Techniques:
Compression - Runtime packers, self-extractive archives (UPX, Themida, VMProtect, etc.)
Obfuscation - Base64/XOR encoding, junk functions, control-flow flattening, string encryption
Persistence - Maintaining long-term access to a system
Privilege Escalation - DLL hijacking, DLL injection, buffer/stack overflow, heap spray, ROP, credential theft, UAC bypasses
Defense Evasion - Killing AV, self-deletion, timestomping, stolen certificates, process hollowing, code injection
Credential Theft - Password storage attacks, keylogging, screenshots
Reconnaissance - Gaining knowledge about system and internal network
Lateral Movement - Accessing and controlling remote systems on a network
Execution - Adversary-controlled code execution (scripts, post-exploitation)
Collection - Gathering sensitive files from target network
Exfiltration - Removing files and information
Command and Control - Communicating with controlled systems`,
  },
  {
    title: "Reverse Engineering (RE) Tools",
    body: `Disassemblers:
- IDA (Free and Pro - most popular)
- Radare
- Capstone

Debuggers:
- x64dbg (used in this workshop)
- Immunity
- OllyDbg (most popular)
- WinDbg

Decompilers:
- Snowman (integrated with x64dbg)
- dotPeek (.NET decompiler)

Information Gathering:
- CFF Explorer - PE header parser
- PE Explorer - PE inspection tool
- BinText - Extract strings from binaries
- Sysinternals Suite (procmon, procexplorer)
- InetSim - Internet Services Simulation Suite
- Yara - Pattern matching rule engine
- Wireshark - Network sniffing
- API Monitor

IDA Common Commands:
- X: Jump to xref to operand
- G: Jump to address
- Shift+;: Enter comment

x64dbg Common Commands:
- ;: Enter comment
- F2: Breakpoint
- F7: Step into
- F8: Step over
- F9: Run
- Space: Edit instruction`,
  },
  {
    title: "LAB 1: Intro",
    body: `In this section you will learn to narrow down specific information and indicators before moving on to deeper static and dynamic analysis.

Download the malware samples from: https://github.com/malwareunicorn/re101

You will need to pass the malware samples to the Victim VM:
1. Download the malware zip to the Sniffer VM host shared folder
2. Navigate to the host shared folder in the Sniffer VM file explorer
3. Copy the zip file into the sniffer's ~/Desktop folder
4. Use python to host the file over HTTP: python -m SimpleHTTPServer 80
5. In the Victim VM, open a browser and navigate to 10.10.10.112 to download the zip

Important: Disable Windows Defender on the Victim VM before proceeding.`,
  },
  {
    title: "Lab 1: Triage Analysis",
    body: `Triage Analysis narrows down specific information and indicators before deeper analysis.

PE Analysis with HxD:
Open Unknown.exe in HxD hex editor. The first two bytes should be 4D 5A (MZ) which is the magic number for PE executables.

PE Analysis with PE Bear:
Open Unknown.exe in PE Bear to view the PE header information. Record any notable library imports like KERNEL32.DLL, ADVAPI32.DLL, etc. and their functions.

String Analysis with BinText:
Open Unknown.exe in BinText to extract readable strings. Look for interesting strings like URLs, file paths, registry keys, etc.

Quick Detonation:
1. Take a snapshot of both VMs named "AnalysisReady"
2. On the Sniffer VM, open Wireshark on eth0 and start capturing
3. On the Victim VM, run Unknown.exe
4. After a few seconds, stop the Wireshark capture
5. Analyze the network traffic for any connections, DNS queries, or HTTP requests
6. Take note of any files created or modified
7. Revert both VMs to the "AnalysisReady" snapshot`,
  },
  {
    title: "Lab 2: Stage1 Static Analysis",
    body: `Static analysis is like reading a map for directions. As you follow through, you capture notes on what things might be interesting when you begin your journey.

Open Unknown.exe in IDA. You should see a control flow graph view of the start function (hit space bar to toggle views).

String Anti-Analysis:
The function uses many push instructions - a technique to hide strings on the stack. Values are in little-endian format. Right-click on push values and select R for readable string. Convert all values from offset 00401151 to 00401188 to find the first Flag.

Following Cross-References (Xrefs):
1. Go to Strings Tab, find "stage2.exe"
2. Double-click to navigate to the string location
3. Place cursor on the reference label and hit X to find code references
4. Select sub_401000 to see where the string is used at 004010B0

Tracing Back to Start:
Follow xrefs backwards through branch/jump instructions until you reach the start function. Keep track of where branch statements occur.

Analyzing sub_401000:
The function creates and writes stage2.exe using Windows API calls:
- CreateFileA - creates the file
- WriteFile - writes data to it
- CreateProcessA - starts the new process

Key API patterns found:
- FindResource, SizeofResource, LoadResource, LockResource (resource extraction)
- GetEnvironmentVariable, CreateFile, WriteFile, CloseHandle (file creation)
- CreateProcess (process execution)`,
  },
  {
    title: "Lab 2: Stage2 Static Analysis",
    body: `The next step is making a rough path to follow for deeper analysis.

Collect stage2.exe from C:\\Users\\victim\\AppData\\Roaming\\stage2.exe and open it in IDA.

Look for Interesting Strings:
In IDA strings tab, find "l00k_wh4t_y0u_m4d3_m3_d0" referenced at 00401065. Follow that string to the code location.

Recognizing Buffers:
The string was used in function sub_401000 for an HTTP request. A buffer argument uses "lea <reg>, <address>" instead of push. The register edi stores the buffer address.

HTTP Request Result:
The buffer (edi) is given to InternetReadFile, so the response from definitely-not-evil.com/l00k_wh4t_y0u_m4d3_m3_d0 is placed into the buffer.

Buffer Check:
The resulting buffer bytes are compared against: 6Ch, 6Dh, 61h, 6Fh

Pseudo code:
if (buffer[0] != 6C) goto Exit
if (buffer[1] != 6D) goto Exit
if (buffer[2] != 61) goto Exit
if (buffer[3] != 6F) goto Exit

If the branch jumps execute, the program exits. You need to bypass these branches to see what happens after the HTTP response. This is the part we control from a debugger in the next section.`,
  },
  {
    title: "Lab 3: Dynamic Analysis",
    body: `Dynamic Analysis determines behaviors that can't be understood by static analysis alone.

Setup:
1. Revert Victim VM to "AnalysisReady" snapshot
2. Open x32dbg.exe on the Victim VM
3. File > Open > Navigate to stage2.exe

Getting to EntryPoint:
Run to the entry point by pressing the right arrow or Debug > Run. The debugger should land at the start function 00401150.

Setting Breakpoints:
Click the dot next to the address or enter "bp <address>" in the command window.
- Set a breakpoint on the jne instruction after sub_00401000 at 00401182
- Hit Run (F9)

Manipulating the Control Flow:
We want to manipulate control flow to get past the buffer check. Step to the jne (jump if not equal) instruction. By double clicking the ZF (Zero Flag), we can toggle it from 1 to 0, changing the branch behavior.

By knowing what the executable expects, you can create a fake server that sends the expected response. Many RATs and bots rely on specific responses to perform their duties. By reversing them, you can recreate the response data.

Running the Program:
Once you have bypassed the 4 branch jump instructions, run the rest of the program to collect the last Flag.

Summary of Functionality:
1. Unknown.exe loads the first flag on the stack
2. It extracts a file from resources and creates stage2.exe in %APPDATA%
3. It runs stage2.exe as a new process
4. stage2.exe calls definitely-not-evil.com/l00k_wh4t_y0u_m4d3_m3_d0 and waits for "lmao" as the response
5. It creates a message box containing an image with the second flag`,
  },
];

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  const existing = await PathModel.findOne({ slug: "reverse-engineering-101" });
  if (existing) {
    console.log("Path already exists — updating sections");
    existing.sections = sections;
    await existing.save();
  } else {
    await PathModel.create({
      title: "Reverse Engineering 101",
      slug: "reverse-engineering-101",
      description:
        "A hands-on workshop covering the fundamentals of reverse engineering Windows malware. Learn RE tools, x86 assembly, PE format, and perform triage, static, and dynamic analysis on real malware samples.",
      difficulty: "Hard",
      challenges: [],
      sections,
      createdBy: "seed-script",
    });
    console.log("Created path: Reverse Engineering 101");
  }

  await mongoose.disconnect();
  console.log("Done");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
