/**
 * Seed script: inserts the "Reverse Engineering 101" learning path.
 * Run once:  npx tsx scripts/seed-re101.ts
 */
import mongoose from "mongoose";
import { readFileSync } from "fs";
import { join } from "path";

const root = process.cwd();
for (const name of [".env.local", ".env"]) {
  try {
    const text = readFileSync(join(root, name), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([\w.]+)\s*=\s*(.*)$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
    }
  } catch {}
}

const MONGO_URI = process.env.MONGO_URL ?? "";
if (!MONGO_URI) {
  console.error("Set MONGO_URL in .env or .env.local");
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
    title: "Welcome to RE 101",
    body: `## What is this course about?

Ever wondered how security researchers figure out what a **piece of malware** is doing? They take it apart, instruction by instruction, and study it. That process is called **Reverse Engineering (RE)**.

In this course, you'll learn the basics of reversing **Windows malware** using real tools and hands-on labs. No prior RE experience needed, just curiosity.

### What you'll learn

- 🛡️ How to set up a **safe malware analysis lab** (so nothing escapes!)
- 🧠 The basics of **x86 assembly**, the language your CPU actually speaks
- 🔍 How to use **disassemblers** and **debuggers** to read and control programs
- 🦠 Common **malware tricks**: how attackers hide, persist, and steal
- 🧪 Hands-on labs where you **analyse real malware samples** step by step

### What you'll need

| Requirement | Minimum |
|---|---|
| RAM | 8 GB |
| Free disk space | 40 GB |
| Internet | Yes (to download VMs) |

> **Tip:** Everything runs inside virtual machines, so your real computer stays safe the entire time.

### How the course works

Each section builds on the previous one. Read through the concepts, then apply them in the labs. By the end, you'll be able to pick apart a suspicious binary and explain exactly what it does.

**Let's get started!**`,
  },
  {
    title: "What is Reverse Engineering?",
    body: `## Breaking things to understand them

**Reverse Engineering** means taking something apart to figure out how it was built and how it works, without having the original blueprints.

Think about it like this: if someone hands you a locked box with gears inside, reverse engineering is the process of examining every gear, spring, and lever until you understand the mechanism well enough to build your own or defeat it.

### In cybersecurity, reverse engineers:

- **Analyse malware** to understand what it does and how to stop it
- **Find vulnerabilities** in software that the developers missed
- **Crack copy protection** (for legitimate research purposes)
- **Understand protocols** that aren't documented

### The mindset

A good reverse engineer:

1. **Loves puzzles**: you enjoy the process of figuring things out
2. **Thinks in layers**: you peel back one layer at a time
3. **Takes notes**: you document everything you find
4. **Is patient**: some problems take hours or days to solve

### The analysis workflow

When you receive a suspicious file, you don't just run it and hope for the best. You follow a structured process:

| Step | What you do | Why |
|---|---|---|
| **1. Triage** | Quick checks: file type, hashes, strings | Decide if it's worth deeper analysis |
| **2. Static analysis** | Read the code without running it | Build a mental map of the program |
| **3. Dynamic analysis** | Run it in a controlled environment | See what it actually does |
| **4. Debugging** | Step through it instruction by instruction | Understand the tricky parts |

> **Key idea:** Always start with the cheapest, fastest analysis first. Only go deeper when you need to.`,
  },
  {
    title: "Setting Up Your Lab",
    body: `## Building a safe playground

Before you touch any malware, you need a **safe, isolated environment**. We use **virtual machines (VMs)**, entire computers running inside your computer. If malware trashes the VM, you just reset it. Your real machine stays untouched.

### The setup: two VMs

| VM | Role | OS | IP Address |
|---|---|---|---|
| **Victim** | Where we run the malware | Windows 10 | 10.10.10.111 |
| **Sniffer** | Captures network traffic | Lubuntu 18.04 | 10.10.10.112 |

The two VMs talk to each other on a **closed internal network** with no internet access. The Sniffer VM runs **InetSim**, which pretends to be the internet so the malware thinks it's online.

### Step-by-step setup

**1. Install VirtualBox** from virtualbox.org for your operating system.

**2. Import both VMs** (File → Import Appliance → select the .ova file)

**3. Configure networking** on both VMs:
- Settings → Network → Attached to: **Internal Network**
- Name: \`re101net\`

**4. Start both VMs** and verify they can talk:
\`\`\`
# On the Victim VM, open cmd.exe and run:
ping 10.10.10.112
\`\`\`
If you see replies, you're connected!

**5. Take a "Clean" snapshot** of both VMs. This is your reset point. You'll come back to this state many times.

**6. Disable Windows Defender** on the Victim VM:
- Windows Security → Virus & Threat Protection → Manage Settings → Toggle off Real-Time Protection

> **Why disable antivirus?** Because it would quarantine or delete the malware samples before you can study them. The VM is isolated, so there's no risk.

**7. Verify InetSim** is running on the Sniffer:
\`\`\`bash
ps -ef | grep inetsim
# If nothing shows, start it:
/etc/init.d/inetsim start
\`\`\`

### Golden rule

> **Always revert to your clean snapshot before each new lab.** This guarantees a consistent starting point and removes any leftover artifacts from previous analysis.`,
  },
  {
    title: "How Windows Programs Work",
    body: `## The Portable Executable (PE) format

Every \`.exe\` and \`.dll\` file on Windows uses the **PE format**. It's called "portable" because the file contains everything Windows needs to load and run the program: code, data, icons, and references to system libraries.

Understanding PE structure helps you spot suspicious patterns before you even look at the code.

### What's inside a PE file?

Think of a PE file like a **shipping container** with a manifest:

| Part | What it contains | Why it matters |
|---|---|---|
| **PE Header** | File metadata, memory layout | Tells Windows *how* to load the program |
| **Sections** | .text (code), .data (variables), .rsrc (resources) | The actual content |
| **Import Table** | List of DLLs and functions used | Reveals what the program *can do* |
| **Resource Section** | Icons, images, embedded files | Malware often hides payloads here |

### Memory layout when a program runs

When Windows loads a PE file, it creates a **process** with this memory layout:

\`\`\`
┌─────────────────┐  High addresses
│   Stack          │  ← Grows downward (function calls, local variables)
├─────────────────┤
│   Heap           │  ← Grows upward (dynamic memory: malloc, new)
├─────────────────┤
│   DLLs           │  ← Shared libraries loaded here
├─────────────────┤
│   Program Image  │  ← Your .exe code and data
├─────────────────┤
│   PEB / TEB      │  ← Process & thread info (bookkeeping)
└─────────────────┘  Low addresses
\`\`\`

### The Stack: the most important data structure

The **stack** is where function calls happen. When a function is called:

1. **Arguments** are pushed onto the stack
2. The **return address** is saved (so the CPU knows where to go back)
3. **Local variables** get space on the stack
4. When the function finishes, everything is cleaned up

Two registers track the stack:
- **ESP** (Stack Pointer): points to the top of the stack
- **EBP** (Base Pointer): marks the start of the current function's frame

> **Why does this matter?** When you're debugging, you'll spend most of your time reading the stack to understand what functions are doing and what data they're working with.`,
  },
  {
    title: "x86 Assembly Basics",
    body: `## The CPU's native language

When you write code in C, Python, or any high-level language, the compiler translates it into **assembly instructions**, the actual commands the CPU executes. A disassembler converts a compiled binary *back* into these instructions so you can read them.

### Little-endian: bytes are stored backwards

x86 stores multi-byte values with the **least significant byte first**. This trips up beginners constantly.

| How you write it | How it's stored in memory |
|---|---|
| \`0xDEADBEEF\` | \`EF BE AD DE\` |
| \`0x41424344\` | \`44 43 42 41\` |

### The three types of instructions

Every assembly instruction falls into one of three categories:

**1. Data movement** (moving values around)
\`\`\`asm
mov eax, 5          ; Put the value 5 into register EAX
mov ebx, [eax]      ; Read from the memory address in EAX, store in EBX
lea ecx, [ebp-8]    ; Load the address (not the value) into ECX
\`\`\`

**2. Arithmetic & logic** (doing math and bitwise operations)
\`\`\`asm
add eax, ebx        ; EAX = EAX + EBX
sub ecx, 1          ; ECX = ECX - 1
xor eax, eax        ; EAX = 0 (quick way to zero a register)
and eax, 0xFF       ; Keep only the lowest byte
\`\`\`

**3. Control flow** (deciding what to execute next)
\`\`\`asm
cmp eax, 0          ; Compare EAX with 0 (sets flags)
jne some_label      ; Jump if Not Equal (ZF=0)
jmp always_go_here  ; Unconditional jump
call my_function    ; Call a function (pushes return address)
ret                 ; Return from function
\`\`\`

### Registers: the CPU's scratch pads

The CPU has 8 general-purpose 32-bit registers:

| Register | Common use |
|---|---|
| **EAX** | Return values, accumulator |
| **EBX** | General purpose (base pointer in some conventions) |
| **ECX** | Loop counter |
| **EDX** | Data, I/O operations |
| **ESI** | Source pointer (string operations) |
| **EDI** | Destination pointer (string operations) |
| **EBP** | Stack frame base pointer |
| **ESP** | Stack top pointer |

**EIP** (Instruction Pointer) is the most important register. It holds the address of the **next** instruction to execute. You can't write to it directly, but \`jmp\`, \`call\`, and \`ret\` change it.

### The flags that control jumps

After a \`cmp\` or arithmetic instruction, the CPU sets **flags**:

| Flag | What it means | Example jump |
|---|---|---|
| **ZF** (Zero) | Result was zero | \`je\` / \`jz\` (jump if equal) |
| **SF** (Sign) | Result was negative | \`js\` (jump if signed) |
| **CF** (Carry) | Unsigned overflow | \`jb\` (jump if below) |
| **OF** (Overflow) | Signed overflow | \`jo\` (jump if overflow) |

> **Pro tip:** In a debugger, you can **flip** these flags to force the program down a different path. This is incredibly powerful for bypassing checks.`,
  },
  {
    title: "Malware Classes & Techniques",
    body: `## Know your enemy

Before you analyse malware, it helps to understand the **categories** it falls into and the **tricks** it uses. This section is your reference guide.

### Malware classes

| Class | What it does | Needs user action? |
|---|---|---|
| **Virus** | Copies itself into other files/programs | Yes, user runs the infected file |
| **Worm** | Spreads across networks on its own | No, fully automated |
| **Trojan** | Pretends to be legit software | Yes, user installs it thinking it's safe |
| **Ransomware** | Encrypts your files, demands payment | No (after initial infection) |
| **RAT** | Gives attacker remote control of your PC | No (after initial infection) |
| **Rootkit** | Hides itself (and other malware) from the OS | No |
| **Info Stealer** | Grabs passwords, cookies, credit cards | No |
| **Dropper** | Downloads and installs other malware | No |
| **Bot** | Joins your PC to a botnet for DDoS, spam, etc. | No |

### Common techniques

**Packing & obfuscation** (making analysis harder)
- **Packers** (UPX, Themida, VMProtect) compress the code and unpack it at runtime
- **String encryption**: readable strings are encrypted and only decrypted when needed
- **Junk code**: meaningless instructions inserted to confuse analysts
- **Control-flow flattening**: restructures the code to destroy the natural flow

**Persistence** (surviving reboots)
- Registry run keys (\`HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\`)
- Scheduled tasks
- Service installation
- DLL hijacking in system directories

**Evasion** (avoiding detection)
- Checking for VMs and sandboxes (and refusing to run if detected)
- Timestomping (faking file timestamps)
- Process hollowing (starting a legit process, then replacing its code)
- Disabling antivirus

**Communication** (talking to the attacker)
- HTTP/HTTPS beacons to command-and-control (C2) servers
- DNS tunnelling
- Custom protocols

> **In the labs**, you'll see several of these techniques in action. The malware sample uses resource extraction, process creation, and HTTP callbacks.`,
  },
  {
    title: "Your RE Toolbox",
    body: `## The tools of the trade

Here are the main tools you'll use in this course and in real-world malware analysis.

### Disassemblers (read the code without running it)

| Tool | Notes |
|---|---|
| **IDA Free** | Industry standard, used in this course |
| **Ghidra** | Free, made by the NSA, includes a decompiler |
| **Radare2 / Cutter** | Open source, command-line + GUI |

### Debuggers (run the code and control it)

| Tool | Notes |
|---|---|
| **x64dbg / x32dbg** | Used in this course, modern and free |
| **OllyDbg** | Classic, still widely used |
| **WinDbg** | Microsoft's debugger, powerful but steep learning curve |

### Information gathering

| Tool | What it does |
|---|---|
| **PE Bear / CFF Explorer** | Parse PE headers: see imports, sections, resources |
| **BinText** | Extract readable strings from a binary |
| **Sysinternals (ProcMon, ProcExp)** | Monitor file, registry, and process activity in real time |
| **Wireshark** | Capture and analyse network traffic |
| **InetSim** | Fake internet services so malware thinks it's online |

### Essential keyboard shortcuts

**IDA Free:**

| Action | Shortcut |
|---|---|
| Jump to cross-reference | \`X\` |
| Jump to address | \`G\` |
| Add comment | \`Shift + ;\` |
| Toggle graph/text view | \`Space\` |
| Rename a label | \`N\` |

**x64dbg:**

| Action | Shortcut |
|---|---|
| Set breakpoint | \`F2\` |
| Step into | \`F7\` |
| Step over | \`F8\` |
| Run | \`F9\` |
| Add comment | \`;\` |
| Edit instruction | \`Space\` |

> **Print these shortcuts** or keep them open in a separate window. You'll use them constantly during the labs.`,
  },
  {
    title: "Lab 1: Triage, First Look",
    body: `## Your first encounter with the unknown

You've received a suspicious file called **Unknown**. Your job: figure out what it is and what it might do, as quickly as possible.

This is **triage analysis**, like an emergency room doctor deciding who needs immediate surgery versus who can wait.

### The triage checklist

Work through these steps in order. Each one takes just a few minutes:

**Step 1: What type of file is this?**

Open the file in the hex editor **HxD**. Look at the first two bytes:

\`\`\`
4D 5A = "MZ" = This is a Windows PE executable
\`\`\`

If you see \`MZ\`, rename the file to \`Unknown.exe\`.

**Step 2: What libraries does it use?**

Open \`Unknown.exe\` in **PE Bear**. Click on the Import Directory. Look for interesting DLL imports:

- \`FindResourceA\`: it might be extracting something from its own resources
- \`CreateProcessA\`: it might be launching another program
- \`Ws2_32.dll\`: it's setting up network connections

> **Think about it:** A program that extracts a resource and creates a new process? That sounds like a **dropper**.

**Step 3: Any readable strings?**

Open the file in **BinText**. Scan through the strings for:
- URLs or domain names
- File paths
- Registry keys
- Error messages or debug strings

**Step 4: Has anyone seen this before?**

Copy the MD5 hash from PE Bear and search it on [VirusTotal](https://virustotal.com). If other analysts have already flagged it, you'll save a lot of time.

**Step 5: What happens when you run it?**

> ⚠️ **Only do this in your isolated VM!**

1. Start **Wireshark** on the Sniffer VM
2. Start **ProcMon** and **ProcExp** on the Victim VM
3. Run \`Unknown.exe\` from the command line
4. Watch what happens

You should see:
- A message box popup (suspicious!)
- Network traffic in Wireshark, look for \`GET /l00k_wh4t_y0u_m4d3_m3_d0\`
- A new file created: \`C:\\Users\\victim\\AppData\\Roaming\\stage2.exe\`

### What we know so far

After 15 minutes of triage, we can already say:

1. It's a PE executable that **creates a new process**
2. It **extracts something** from its resource section
3. It makes an **HTTP request** to \`definitely-not-evil.com\`
4. It **drops stage2.exe** in the AppData folder
5. It shows a **message box** that says "totally not malware"

That's a lot of intel from just a quick look! Now let's go deeper.`,
  },
  {
    title: "Lab 2: Static Analysis",
    body: `## Understanding the code without running it

Static analysis is like studying a map before a road trip. You're not driving yet. You're figuring out the route, noting landmarks, and planning where to stop.

### Opening Unknown.exe in IDA

Load the file in **IDA Free**. You'll see the **start** function in graph view. Press \`Space\` to toggle between graph and text views.

### Spotting anti-analysis tricks

Scroll through the start function. Notice all those \`push\` instructions with hex values? That's a trick malware uses to **hide strings on the stack**.

\`\`\`asm
push 67616C66h    ; In little-endian, this spells "flag" backwards
push 7B303178h    ; Part of the hidden string
; ... more pushes ...
\`\`\`

**To reveal the hidden string:**
1. Right-click on a hex value (e.g., \`67616C66h\`)
2. Select the \`R\` option to convert to readable text
3. Convert all push values from offset \`00401151\` to \`00401188\`
4. Read the string backwards (little-endian!). That's your **first flag**!

### Following the breadcrumbs with cross-references

Now let's find out how \`stage2.exe\` gets created:

1. Go to the **Strings** tab in IDA
2. Find \`stage2.exe\` and double-click it
3. Place your cursor on the reference label and press \`X\`
4. This shows you every piece of code that uses this string
5. Click on \`sub_401000\`. This is the function that creates the file

### What sub_401000 does (the dropper logic)

This function follows a classic **dropper pattern**:

\`\`\`
1. FindResource    → Find the hidden payload in the resource section
2. SizeofResource  → Check how big it is
3. LoadResource    → Load it into memory
4. LockResource    → Get a pointer to the data
5. CreateFileA     → Create "stage2.exe" on disk
6. WriteFile       → Write the payload data to the file
7. CreateProcessA  → Run stage2.exe as a new process
\`\`\`

### Stage 2 static analysis

Now open \`stage2.exe\` (from \`C:\\Users\\victim\\AppData\\Roaming\\\`) in IDA.

Find the string \`l00k_wh4t_y0u_m4d3_m3_d0\`. It's used in the HTTP callback function.

The critical code looks like this:

\`\`\`
1. Build the URL: definitely-not-evil.com/l00k_wh4t_y0u_m4d3_m3_d0
2. Send HTTP GET request
3. Read the response into a buffer
4. Check if buffer[0] == 0x6C ('l')
5. Check if buffer[1] == 0x6D ('m')
6. Check if buffer[2] == 0x61 ('a')
7. Check if buffer[3] == 0x6F ('o')
8. If all match → continue to the hidden functionality
9. If any fail → exit immediately
\`\`\`

The malware is waiting for the server to respond with **"lmao"**. If the response doesn't match, the program quits. We'll need the debugger to bypass this check.`,
  },
  {
    title: "Lab 3: Dynamic Analysis",
    body: `## Stepping through the code, instruction by instruction

This is where it gets exciting. You're going to **run** the malware in a debugger, **control** its execution, and **force** it to reveal its secrets.

### Setup

1. Revert Victim VM to your **Clean** snapshot
2. Disable Windows Defender again
3. Make sure InetSim is running on the Sniffer VM
4. Open **x32dbg** on the Victim VM
5. Load \`stage2.exe\` into x32dbg (File → Open)

### Getting to the entry point

Press **F9** (Run). The debugger will stop at the **entry point**, address \`00401150\`.

### Setting your first breakpoint

From our static analysis, we know the buffer check happens at \`00401182\`. Let's set a breakpoint there:

1. Press \`Ctrl+G\` and type \`00401182\`
2. Press **F2** to set a breakpoint (the line turns red)
3. Press **F9** to run until the breakpoint

The program will execute, make its HTTP request (InetSim will respond), and stop right at our breakpoint.

### The magic trick: flipping the Zero Flag

The instruction at the breakpoint is:
\`\`\`asm
jne loc_4012E6    ; Jump if Not Equal → goes to exit
\`\`\`

The program compared the first byte of the HTTP response with \`0x6C\` ('l'). Since InetSim didn't respond with "lmao", the comparison failed and the **Zero Flag (ZF)** is set to 0, meaning the \`jne\` will jump to the exit.

**To bypass this:**
1. Look at the **Flags** panel on the right side of x32dbg
2. Find **ZF** (Zero Flag)
3. **Double-click** it to toggle from 0 to 1
4. Now the \`jne\` won't jump and the program continues!

Press **F8** to step over. You'll hit the next check (\`0x6D\`). Flip ZF again. Repeat for all **four** checks.

### Revealing the hidden payload

After bypassing all four checks, press **F9** to run the rest of the program.

🎉 **A message box appears with the second flag!**

### What the malware actually does (full picture)

Now you've seen the entire lifecycle:

| Step | What happens |
|---|---|
| 1 | \`Unknown.exe\` loads a hidden flag string onto the stack |
| 2 | It extracts \`stage2.exe\` from its PE resource section |
| 3 | It writes \`stage2.exe\` to \`%APPDATA%\` and runs it |
| 4 | \`stage2.exe\` calls \`definitely-not-evil.com/l00k_wh4t_y0u_m4d3_m3_d0\` |
| 5 | It checks if the response is "lmao" |
| 6 | If the check passes, it shows the second flag |

### What you learned

- How to use a **debugger** to step through code
- How to set **breakpoints** at key locations
- How to **manipulate flags** to control program flow
- How to **bypass** runtime checks in malware
- How to combine **static** and **dynamic** analysis for full understanding

> **This is exactly how professional malware analysts work.** The tools get fancier and the malware gets trickier, but the fundamental process is the same: triage → static → dynamic → document.

**Congratulations, you've completed Reverse Engineering 101!** 🎓`,
  },
];

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  const existing = await PathModel.findOne({ slug: "reverse-engineering-101" });
  if (existing) {
    existing.sections = sections;
    existing.description =
      "Learn to reverse engineer Windows malware from scratch. Set up a safe lab, understand x86 assembly, master disassemblers and debuggers, and analyse real malware samples hands-on.";
    existing.difficulty = "Medium";
    await existing.save();
    console.log("Updated existing Reverse Engineering 101 path");
  } else {
    await PathModel.create({
      title: "Reverse Engineering 101",
      slug: "reverse-engineering-101",
      description:
        "Learn to reverse engineer Windows malware from scratch. Set up a safe lab, understand x86 assembly, master disassemblers and debuggers, and analyse real malware samples hands-on.",
      difficulty: "Medium",
      challenges: [],
      sections,
      createdBy: "system",
    });
    console.log("Created Reverse Engineering 101 path");
  }

  await mongoose.disconnect();
  console.log("Done");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
