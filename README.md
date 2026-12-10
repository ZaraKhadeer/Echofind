# EchoFind – Campus Lost & Found Platform

**Live Demo:** [EchoFind](https://echo-find-nu.vercel.app/)

---

## Project Overview

**EchoFind** is a web-based campus lost and found platform designed to help students report, search for, and recover misplaced belongings.

Users can post details about lost or found items, browse available reports, and connect with other users through the messaging interface.

The application uses Firebase services for user authentication, cloud data storage, and item image uploads. A potential-match scoring system helps users identify items that may correspond to their reports.

---

## Key Features

- **User Authentication:** Register and log in using Firebase Authentication.
- **Lost & Found Reporting:** Submit reports for lost or found items with details such as title, description, category, location, date, and item type.
- **Image Uploads:** Upload item images using Firebase Storage.
- **Item Search:** Browse and search for lost and found items.
- **Category Filters:** Filter reports by item type and category.
- **Potential Match Suggestions:** Identify potentially related lost and found reports.
- **Dashboard:** View recent items, activity, category statistics, and potential matches.
- **My Items:** View and manage personal item reports.
- **Messaging Interface:** Communicate with other users regarding reported items.
- **User Profile:** View and update profile information.
- **Responsive Interface:** User-friendly interface for navigating the platform.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Structure of the website |
| CSS3 | Styling and layout |
| JavaScript | Frontend functionality |
| Firebase Authentication | User authentication |
| Cloud Firestore | Database for storing item and user information |
| Firebase Storage | Storage for uploaded item images |
| Vercel | Website deployment |

---

## System Workflow

1. Users register or log in to the EchoFind platform.
2. Users report lost or found items by entering item details.
3. Item images are uploaded to Firebase Storage.
4. Item information is stored in Cloud Firestore.
5. Users browse and search for reported items.
6. The system helps identify potential matches between lost and found reports.
7. Users can communicate through the messaging interface to help recover belongings.

---

## Live Demo

The project is deployed using Vercel.

**Website:** https://echo-find-nu.vercel.app/

---

## Project Directory Structure

```text
Echofind/
│
└── frontend/
    │
    ├── index.html
    ├── about.html
    ├── login.html
    ├── register.html
    ├── dashboard.html
    ├── report-item.html
    ├── search.html
    ├── my-items.html
    ├── messages.html
    ├── profile.html
    │
    ├── css/
    │   ├── style.css
    │   └── fluid-cursor.css
    │
    └── js/
        ├── firebase-config.js
        ├── firebase-service.js
        ├── auth.js
        ├── landing.js
        ├── dashboard.js
        ├── report.js
        ├── search.js
        ├── my-items.js
        ├── messages.js
        ├── profile.js
        └── fluid-cursor.js
```

---

## Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/Echofind.git
```

Navigate to the project folder:

```bash
cd Echofind
```

### Step 2: Configure Firebase

1. Create a project in the Firebase Console.
2. Enable Firebase Authentication.
3. Configure the required sign-in methods.
4. Create a Cloud Firestore database.
5. Enable Firebase Storage.
6. Obtain your Firebase web app configuration.
7. Update the Firebase configuration in:

```text
frontend/js/firebase-config.js
```

### Step 3: Run the Project Locally

Navigate to the frontend folder:

```bash
cd frontend
```

Start a local server using Python:

```bash
python -m http.server 8000
```

Open the website in your browser:

```text
http://localhost:8000
```

---

## Screenshots

Screenshots of the application can be added below to demonstrate the user interface.

### Landing Page

![EchoFind Landing Page](screenshots/landing-page.png)

### Dashboard

![EchoFind Dashboard](screenshots/dashboard.png)

### Search Page

![EchoFind Search Page](screenshots/search.png)

### Report Item Page

![EchoFind Report Item](screenshots/report-item.png)

---

## Future Improvements

- Improve the accuracy of potential item matching.
- Implement advanced search functionality.
- Add real-time notifications for potential matches.
- Improve messaging and chat functionality.
- Enhance mobile responsiveness.
- Strengthen database security and validation.
- Improve user experience and accessibility.

---

## Contributing

Contributions, suggestions, and bug reports are welcome.

Developers can fork the repository, make improvements, and submit pull requests.

---

## License

This project is developed for educational and hackathon purposes.

A formal open-source license has not yet been specified.
