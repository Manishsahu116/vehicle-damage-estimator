Here’s your content perfectly formatted as a professional **`README.md`** file 👇

---

````markdown
# 🚗 AI Vehicle Damage Quoter (Powered by Gemini Vision)

A **responsive web application** designed to instantly calculate preliminary repair cost estimates for vehicle damage based on an uploaded image.  
It leverages **Google's Gemini 2.5 Flash model** for visual recognition and damage assessment, coupled with **Firebase Firestore** for persistent pricing data and user management.

---

## ✨ Features

- **AI Damage Assessment:**  
  Uses the Gemini API to automatically detect the **vehicle model/brand**, the **damaged part** (e.g., Bumper, Fender), and the **severity** (e.g., Minor Scratch, Severe Crack).

- **Real-time Cost Estimation:**  
  Calculates the total repair cost in **Indian Rupees (₹)** based on predefined, model-specific parts pricing and labor hours stored in Firestore.

- **Itemized Report:**  
  Displays a detailed breakdown of **parts cost vs. labor cost** for each detected damage instance.

- **AI Assistant:**  
  Generates **communication drafts** and **pre-repair safety advice** using the Gemini Text API.

- **Secure Authentication:**  
  Uses **Firebase Anonymous Authentication** for seamless, zero-friction user sessions while maintaining data isolation via unique user IDs.

- **Responsive Design:**  
  Fully optimized using **Tailwind CSS** for mobile, tablet, and desktop devices.

---

## 🛠️ Local Setup & Installation

This project is built with **React** and **Vite**.

### **Prerequisites**
- [Node.js](https://nodejs.org/) (v18+)
- [npm](https://www.npmjs.com/)
- A **Google Cloud Project** with the **Gemini API** enabled.
- A **Firebase Project** with **Firestore Database** and **Authentication (Anonymous Sign-in)** enabled.

---

### **Step 1: Clone and Install Dependencies**

```bash
# Assuming your project is named 'damage-quoter-app'
cd damage-quoter-app
npm install
npm install firebase tailwindcss postcss autoprefixer
````

---

### **Step 2: Configure Environment Variables**

Create a file named **`.env`** in the root directory of your project and populate it with your configuration keys.

| Variable                            | Source                          | Description                                    |
| ----------------------------------- | ------------------------------- | ---------------------------------------------- |
| `VITE_FIREBASE_API_KEY`             | Firebase Console                | The `apiKey` from your Web App config.         |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Firebase Console                | The `authDomain`.                              |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase Console                | The `projectId`.                               |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Firebase Console                | The `storageBucket`.                           |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Console                | The `messagingSenderId`.                       |
| `VITE_FIREBASE_APP_ID`              | Firebase Console                | The critical `appId` from your Web App config. |
| `VITE_GEMINI_API_KEY`               | Google AI Studio / Google Cloud | Your API key for the Gemini API.               |

---

### **Step 3: Configure Tailwind CSS**

Ensure your **`src/index.css`** includes the following Tailwind directives:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

### **Step 4: Run the Application**

The Firebase service functions will automatically attempt to **sign in a user anonymously** and **seed the mock parts and labor pricing data** into your Firestore database on the first run.

```bash
npm run dev
```

---

## 🔒 Security and Database Setup (Crucial)

You **MUST** configure your Firestore Security Rules correctly for the app to function.
The initialization process requires the Anonymous User to read public data and write their user profile.

### **Firestore Security Rules**

Go to your **Firebase Console → Firestore Database → Rules**, and publish the following rules for **initial testing**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // ALLOW READ/WRITE for all collections under 'artifacts' 
    // for ANY authenticated user (request.auth != null).
    match /artifacts/{appId}/{document=**} {
      allow read, write: if request.auth != null;
    }

    // Default catch-all rule (restricts general access)
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## 🧩 Tech Stack

* **Frontend:** React + Vite + Tailwind CSS
* **Backend Services:** Firebase Firestore & Authentication
* **AI Integration:** Gemini Vision & Text APIs
* **Authentication:** Firebase Anonymous Sign-in
* **Hosting:** Vercel / Firebase Hosting (Recommended)

---

## 📄 License

This project is licensed under the **MIT License**.
Feel free to use, modify, and distribute with proper attribution.

---

