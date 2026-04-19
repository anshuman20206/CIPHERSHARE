# 🔐 CipherShare: Secure E2E File Sharing

CipherShare is a high-security, full-stack file distribution platform designed for temporary and protected file transfers. It leverages professional-grade encryption protocols and a "Terminal" aesthetic to provide a secure environment for sensitive data handover.

## 🚀 Core Features

- **End-to-End Handshake**: Files are encrypted with **AES-256-CBC** before being stored on the server.
- **Identity Verification**: Optional password protection using **BCrypt** hashing for secure verification.
- **Self-Destruct Logic**: Configurable expiry times (in hours) and maximum download limits.
- **One-Time Streams**: Once a file hits its limit or expires, the metadata and storage are purged.
- **Zero-Trust UI**: A sleek, dark-themed dashboard built with **React**, **Tailwind CSS**, and **framer-motion**.
- **Instant Sharing**: Generate and copy secure links immediately upon upload.

## 🛠️ Technology Stack

### Frontend
- **Language**: TypeScript
- **Framework**: React / Vite
- **Styling**: Tailwind CSS / Shadcn UI
- **Animations**: Framer Motion
- **Icons**: Lucide React

### Backend
- **Language**: TypeScript
- **Runtime**: Node.js / Express
- **File Handling**: Multer
- **Security**: 
  - `crypto` (AES-256-CBC for file encryption)
  - `bcryptjs` (Password hashing)
  - `uuid` (Secure link generation)

## 📁 Languages Used

The project is built using a modern **TypeScript**-first approach:
1. **TypeScript (95%)**: used for both server-side logic and client-side application state.
2. **CSS (3%)**: Global styling via Tailwind CSS directives.
3. **HTML (2%)**: Minimal entry-point structure.

## 🏁 Getting Started

### Prerequisites
- Node.js (v18+)
- Java JDK 17+ (For Java Backend)
- Maven (For Java Backend)

### Option 1: Full-Stack TypeScript (Current Preview Mode)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

### Option 2: Java Spring Boot Backend (For Local Desktop)
I have provided a professional Spring Boot implementation in the `/java-server` directory for you to run locally.

1. Navigate to the java directory:
   ```bash
   cd java-server
   ```
2. Build and run the project:
   ```bash
   mvn spring-boot:run
   ```
3. The server will start at `http://localhost:8080`.
   *Note: Update the frontend proxy or base URL in `package.json` or Axios config if you want to point the React app to this Java port.*

## 🔒 Security Architecture

1. **Upload**: The server generates a unique 32-byte key and 16-byte IV for every file.
2. **Encryption**: The file buffer is encrypted using AES-256-CBC. The IV is prepended to the encrypted payload.
3. **Storage**: Encrypted files are stored in `/uploads`. Metadata is stored in `metadata.db.json`.
4. **Download**: The server validates credentials, decrypts the buffer in memory, and streams it to the user. No decrypted data ever touches the server's disk.

---
*Created with security and privacy in mind.*
