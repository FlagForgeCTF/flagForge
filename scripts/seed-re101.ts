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
    body: `## What you will do here

Reverse engineering means taking a finished program apart to find out what it does, without its source code. In this course you do that to two pieces of Windows malware, and each one hides a flag.

You don't need experience. It helps if you have written a little code in any language.

### The ten parts

- Parts 1 to 3 explain the job and help you build a lab where malware can't reach your own files.
- Parts 4 to 7 cover how Windows programs are built, how to read x86 assembly, what malware tends to do, and the tools.
- Parts 8 to 10 are the labs. You look at a suspicious file, read its code, then run it under a debugger.

### What you need

| | At least |
|---|---|
| Memory | 8 GB |
| Free disk space | 40 GB |
| Internet | To download the two virtual machines |

You only ever run the malware inside a virtual machine. Don't open the sample on your own computer.`,
  },
  {
    title: "What is Reverse Engineering?",
    body: `## Reading a program nobody explains

A compiled program has lost its variable names, its comments and its structure. What is left is instructions for the processor. Reverse engineers work back from those to what the author meant.

In security, people do this to:

- find out what a piece of malware does and how to stop it
- find bugs in software that comes without source code
- understand file formats and protocols that were never documented

### The order of work

You don't run a suspicious file first and think later. Work from the cheap checks to the slow ones:

| Step | What you do | What you get |
|---|---|---|
| 1. Triage | Check the file type, the hash, the readable strings | A decision: is this worth more time? |
| 2. Static analysis | Read the code without running it | A rough map of the program |
| 3. Dynamic analysis | Run it in the lab and watch | What it really does to files and the network |
| 4. Debugging | Stop it and step through single instructions | Answers about the parts that made no sense |

Stop as soon as you have your answer. Many files never get past step 1.

### Keep notes

Write down every address, file name and guess as you go. You will come back to a function two hours later and have no memory of why you marked it.`,
  },
  {
    title: "Setting Up Your Lab",
    body: `## Two virtual machines and no internet

A virtual machine (VM) is a whole computer running in a window on yours. When malware wrecks it, you set it back to a saved state and carry on.

| VM | Job | System | Address |
|---|---|---|---|
| Victim | Runs the malware | Windows 10 | 10.10.10.111 |
| Sniffer | Records the network traffic | Lubuntu 18.04 | 10.10.10.112 |

The two can reach each other and nothing else. The Sniffer runs InetSim, which answers like the internet would, so the malware believes it is online.

### Setup

**1. Install VirtualBox** from virtualbox.org.

**2. Import both VMs.** In the File menu choose Import Appliance, then pick the \`.ova\` file.

**3. Put both on the same closed network.** In each VM's settings, open Network, set "Attached to" to Internal Network and name it \`re101net\`.

**4. Start both and test the connection.** On the Victim, open \`cmd.exe\` and run:

\`\`\`
ping 10.10.10.112
\`\`\`

Replies mean they can see each other.

**5. Turn off Windows Defender on the Victim.** Open Windows Security, then Virus & threat protection, then Manage settings, and switch off Real-time protection. Otherwise it deletes the samples before you can look at them.

**6. Check InetSim on the Sniffer:**

\`\`\`bash
ps -ef | grep inetsim
# nothing listed? start it:
/etc/init.d/inetsim start
\`\`\`

**7. Take a snapshot of both VMs** and call it Clean.

> Go back to the Clean snapshot before every lab. Leftovers from the last run will mislead you.

Before you run anything, look at the Victim's network setting once more. If it says NAT or Bridged, the malware can reach the real internet.`,
  },
  {
    title: "How Windows Programs Work",
    body: `## The PE file

Every \`.exe\` and \`.dll\` on Windows is a Portable Executable, PE for short. The file holds the code and data, plus the instructions Windows needs to load them. You can learn a lot from it before you read any code.

| Part | What it holds | What it tells you |
|---|---|---|
| Header | Layout and general facts about the file | How Windows will load it |
| Sections | \`.text\` for code, \`.data\` for variables, \`.rsrc\` for resources | Where to look |
| Import table | The DLLs and functions the program uses | What it is able to do |
| Resources | Icons, images, any embedded file | A common place to hide a second program |

### In memory

When you start a program, Windows gives it its own stretch of memory. Simplified, it looks like this:

\`\`\`
high addresses
+-----------------+
| PEB and TEB     |  facts Windows keeps about the process
+-----------------+
| DLLs            |  shared libraries
+-----------------+
| Program image   |  the .exe itself, code and data
+-----------------+
| Heap            |  memory asked for while running
+-----------------+
| Stack           |  function calls and local variables
+-----------------+
low addresses
\`\`\`

The exact order changes between programs and Windows versions. The stack is the one to know well, because you will read it all the time in a debugger. It grows downwards, towards lower addresses.

### What happens in a function call

1. The caller pushes the arguments onto the stack.
2. \`call\` pushes the return address, so the processor knows where to go back to.
3. The function makes room on the stack for its local variables.
4. At the end it clears that room and returns.

Two registers keep track. ESP points to the top of the stack. EBP usually points to the start of the current function's part, called its frame.`,
  },
  {
    title: "x86 Assembly Basics",
    body: `## What the processor actually reads

A compiler turns source code into machine instructions. A disassembler turns those back into text, one instruction per line. That text is assembly, and you only need a small part of it to follow most programs.

### Bytes come out backwards

x86 stores a number with its smallest byte first. This is called little-endian, and it catches everyone at the start.

| You write | Memory holds |
|---|---|
| \`0xDEADBEEF\` | \`EF BE AD DE\` |
| \`0x41424344\` | \`44 43 42 41\` |

### Moving values

\`\`\`asm
mov eax, 5          ; put 5 into EAX
mov ebx, [eax]      ; read memory at the address in EAX, put it into EBX
lea ecx, [ebp-8]    ; put the address into ECX, not its contents
\`\`\`

### Arithmetic and logic

\`\`\`asm
add eax, ebx        ; EAX = EAX + EBX
sub ecx, 1          ; ECX = ECX - 1
xor eax, eax        ; EAX = 0, the usual way to clear a register
and eax, 0xFF       ; keep only the lowest byte
\`\`\`

### Deciding what runs next

\`\`\`asm
cmp eax, 0          ; compare EAX with 0 and set the flags
jne some_label      ; jump if they were not equal
jmp always_go_here  ; jump no matter what
call my_function    ; save the return address and jump
ret                 ; go back to the caller
\`\`\`

### Registers

Registers are small storage slots inside the processor. In 32-bit code there are eight general ones:

| Register | Often used for |
|---|---|
| EAX | The return value of a function |
| EBX | Anything |
| ECX | Counting loops |
| EDX | Extra data, such as half of a large product |
| ESI | The source when copying |
| EDI | The destination when copying |
| EBP | The start of the stack frame |
| ESP | The top of the stack |

A ninth, EIP, holds the address of the next instruction. Code can't write to it directly. Jumps, calls and returns change it.

### Flags

\`cmp\` and most arithmetic leave their result in flags, and the next jump reads them:

| Flag | Set when | Jump that reads it |
|---|---|---|
| ZF, zero | The result was zero | \`je\`, \`jz\` |
| SF, sign | The result was negative | \`js\` |
| CF, carry | An unsigned result didn't fit | \`jb\` |
| OF, overflow | A signed result didn't fit | \`jo\` |

In a debugger you can change a flag by hand and send the program down the other path. Lab 3 depends on it.`,
  },
  {
    title: "Malware Classes & Techniques",
    body: `## Names for what you will find

Use this part as a reference. Real samples often fit several of these at once.

| Class | What it does | How it gets in or spreads |
|---|---|---|
| Virus | Copies itself into other files | Someone runs an infected file |
| Worm | Spreads over the network by itself | Nobody has to do anything |
| Trojan | Pretends to be useful software | Someone installs it |
| Ransomware | Encrypts files and asks for money | Usually brought in by something else |
| RAT | Gives an attacker remote control | Usually brought in by something else |
| Rootkit | Hides itself and other malware from the system | Needs high privileges first |
| Info stealer | Takes passwords, cookies and card numbers | Often inside a trojan |
| Dropper | Carries another program inside itself and runs it | Often the first file you receive |
| Bot | Puts the computer in a network used for spam or attacks | Any of the above |

### Making your work harder

- Packers such as UPX, Themida and VMProtect compress the code and unpack it while running.
- Strings are encrypted and only decrypted when needed.
- Junk instructions do nothing except waste your time.
- Control-flow flattening tears up the normal order of the code.

### Surviving a restart

- Registry run keys, such as \`HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\`
- Scheduled tasks
- A Windows service
- A DLL placed where a trusted program will load it

### Staying unseen

- Checking for a VM or sandbox and quitting if it finds one
- Faking file dates
- Process hollowing: starting a normal program and swapping its code
- Switching off antivirus

### Talking to its owner

- HTTP or HTTPS requests to a command-and-control server, C2 for short
- Data hidden in DNS lookups
- A protocol of its own

The sample in the labs is a dropper. It hides a program in its resources, starts it, and that program calls home over HTTP.`,
  },
  {
    title: "Your RE Toolbox",
    body: `## Tools for the labs

Tools in the first table are the ones you need. The second lists others you will hear about.

| Tool | What you use it for |
|---|---|
| HxD | Looking at the raw bytes of a file |
| PE Bear | Reading a PE file's header, imports and resources |
| BinText | Pulling out readable strings |
| IDA Free | Reading the code without running it |
| x32dbg | Running the program step by step |
| ProcMon, ProcExp | Watching files, the registry and processes |
| Wireshark | Recording network traffic |
| InetSim | Pretending to be the internet |

| Also worth knowing | |
|---|---|
| Ghidra | Free, from the NSA. It can turn assembly into something close to C |
| Radare2, Cutter | Open source, for the command line and with windows |
| x64dbg | The same as x32dbg, for 64-bit programs |
| OllyDbg | Older, you will see it in many tutorials |
| WinDbg | Microsoft's debugger. Hard to learn, and needed for driver work |

### Keys in IDA Free

| Key | Does |
|---|---|
| \`Space\` | Switch between graph and text |
| \`X\` | Show where something is used |
| \`G\` | Go to an address |
| \`N\` | Rename |
| \`Shift + ;\` | Add a comment |

### Keys in x32dbg

| Key | Does |
|---|---|
| \`F2\` | Set a breakpoint |
| \`F7\` | Step into a call |
| \`F8\` | Step over a call |
| \`F9\` | Run |
| \`;\` | Add a comment |
| \`Space\` | Edit the instruction |`,
  },
  {
    title: "Lab 1: Triage, First Look",
    body: `## A file called Unknown

Someone sent you a file called \`Unknown\`, with no extension. Find out what it is and decide whether it deserves more of your time. Plan for about 15 minutes.

### 1. What kind of file is it?

Open it in HxD and look at the first two bytes.

\`\`\`
4D 5A    "MZ"    a Windows program
\`\`\`

If you see \`MZ\`, rename the file to \`Unknown.exe\`.

### 2. What does it import?

Open it in PE Bear and go to the import directory. Three things stand out:

- \`FindResourceA\` reads something out of the file's own resources.
- \`CreateProcessA\` starts another program.
- \`Ws2_32.dll\` is the Windows network library.

A program that unpacks a resource and then starts a process is probably a dropper.

### 3. Are there readable strings?

Open it in BinText and look for web addresses, file paths, registry keys and error messages.

### 4. Has anyone seen it before?

Copy the MD5 hash from PE Bear and search for it on [VirusTotal](https://virustotal.com). Search for the hash and don't upload the file: on a real case, an upload can warn the attacker.

### 5. What happens when it runs?

> Do this only inside the Victim VM, with the network set to Internal Network.

1. Start Wireshark on the Sniffer.
2. Start ProcMon and ProcExp on the Victim.
3. Run \`Unknown.exe\` from the command line and watch.

You should see:

- a message box saying "totally not malware"
- a request in Wireshark for \`GET /l00k_wh4t_y0u_m4d3_m3_d0\`
- a new file, \`C:\\Users\\victim\\AppData\\Roaming\\stage2.exe\`

### Your notes so far

1. \`Unknown.exe\` is a Windows program that starts a second one.
2. It takes that second program out of its own resources.
3. It saves it as \`stage2.exe\` in the AppData folder.
4. Something sends an HTTP request to \`definitely-not-evil.com\`.

You don't know yet which of the two programs sends the request, or what it does with the answer. That is Lab 2.`,
  },
  {
    title: "Lab 2: Static Analysis",
    body: `## Reading the code

Nothing runs in this lab. You read both programs and find out how they work.

### Open Unknown.exe

Load it in IDA Free. You land in the \`start\` function, in graph view. Press \`Space\` to switch to text.

### A string hidden on the stack

Scroll down and you find a long row of \`push\` instructions with hex values:

\`\`\`asm
push 67616C66h    ; the bytes in memory spell "flag"
push 7B303178h    ; more of the same string
; ...
\`\`\`

The program builds the string piece by piece, so BinText can't find it. To read it:

1. Right-click a value, for example \`67616C66h\`.
2. Choose the option with the shortcut \`R\` to show it as characters.
3. Do the same for every push from \`00401151\` to \`00401188\`.
4. Read each piece backwards, because of little-endian. That is your first flag.

### Where does stage2.exe come from?

1. Open the Strings tab and double-click \`stage2.exe\`.
2. Put the cursor on its label and press \`X\` to list the code that uses it.
3. Go to \`sub_401000\`.

That function makes seven Windows calls in this order:

\`\`\`
1. FindResource     find the hidden program in the resources
2. SizeofResource   get its size
3. LoadResource     load it into memory
4. LockResource     get a pointer to it
5. CreateFileA      create stage2.exe on disk
6. WriteFile        write the program into it
7. CreateProcessA   start it
\`\`\`

You will meet this sequence in many droppers.

### Now stage2.exe

Open \`C:\\Users\\victim\\AppData\\Roaming\\stage2.exe\` in IDA and find the string \`l00k_wh4t_y0u_m4d3_m3_d0\`. The function that uses it does this:

\`\`\`
ask definitely-not-evil.com for /l00k_wh4t_y0u_m4d3_m3_d0
read the answer into a buffer
is buffer[0] equal to 0x6C, "l"?
is buffer[1] equal to 0x6D, "m"?
is buffer[2] equal to 0x61, "a"?
is buffer[3] equal to 0x6F, "o"?
all four match:   go on to the hidden part
any one differs:  quit
\`\`\`

It waits for a server to answer "lmao". InetSim doesn't, so the program quits. In Lab 3 you make it go on anyway.`,
  },
  {
    title: "Lab 3: Dynamic Analysis",
    body: `## Making it talk

You run \`stage2.exe\` in a debugger, stop it at the check you found, and change the result.

### Get ready

1. Set the Victim back to its Clean snapshot.
2. Check that Defender is off and InetSim is running on the Sniffer.
3. Run \`Unknown.exe\` once more, so that \`stage2.exe\` is there again.
4. Open \`stage2.exe\` in x32dbg and press \`F9\`. It stops at the entry point, \`00401150\`.

### Stop at the check

1. Press \`Ctrl+G\` and enter \`00401182\`.
2. Press \`F2\` to set a breakpoint. The address turns red.
3. Press \`F9\`. The program sends its request, InetSim answers, and it stops at your breakpoint.

### Change the answer

You are now on this instruction:

\`\`\`asm
jne loc_4012E6    ; not equal: jump to the exit
\`\`\`

The program has just compared the first letter of the answer with "l". It didn't match, so the zero flag, ZF, is 0 and the jump would be taken.

1. Find ZF in the panel on the right.
2. Double-click it. It changes from 0 to 1.
3. Press \`F8\`. The jump is skipped and the program goes on.

The same check follows for "m", "a" and "o". Change ZF each time, four times in all. Then press \`F9\`.

A message box opens with the second flag.

### The whole story

| | |
|---|---|
| 1 | \`Unknown.exe\` builds a hidden flag on the stack |
| 2 | It takes \`stage2.exe\` out of its resources |
| 3 | It saves it in \`%APPDATA%\` and starts it |
| 4 | \`stage2.exe\` asks \`definitely-not-evil.com\` for a page |
| 5 | It checks whether the answer is "lmao" |
| 6 | If it is, it shows the second flag |

Real samples are longer and fight back more, but you work through them in the same order: triage, static, dynamic, and notes all the way.

### What next

Take your notes from the three labs and write one page about this sample: what it is, what it does to a computer, and how someone could spot it. Then try the [reverse engineering challenges](/problems?category=Reverse%20Engineering).`,
  },
];

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  const existing = await PathModel.findOne({ slug: "reverse-engineering-101" });
  if (existing) {
    existing.sections = sections;
    existing.description =
      "Take two pieces of Windows malware apart. You build a safe lab, learn to read x86 assembly, and find the flag each one hides.";
    existing.difficulty = "Medium";
    await existing.save();
    console.log("Updated existing Reverse Engineering 101 path");
  } else {
    await PathModel.create({
      title: "Reverse Engineering 101",
      slug: "reverse-engineering-101",
      description:
        "Take two pieces of Windows malware apart. You build a safe lab, learn to read x86 assembly, and find the flag each one hides.",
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
