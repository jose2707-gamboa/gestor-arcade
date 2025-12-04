# **App Name**: Arcade Manager

## Core Features:

- Session Management: Create, read, update, and delete (CRUD) operations for managing user sessions, including starting, editing, closing, and deleting sessions. This encompasses session details like station, customer, status, and total calculations.
- Product Management: Administer products (time, snacks, drinks) and stations (Xbox/PC) through CRUD operations. Includes managing product details like name, kind, price, and active status.  Stations must have an active state.
- Real-time Session Updates: Cloud Function to recalculate totals on session items (sessions/{sessionId}/items) when items are added, edited, or deleted, applying promotions automatically based on the day of the week (Tuesday/Thursday for 2x1).
- Promotional Toggle: Enable/disable '2x1' promotions on specific days (Tuesdays/Thursdays), influencing session totals as managed by the Real-time Session Updates function.  The promotions collection keeps track of active promotions.
- Daily Reports: Cloud Function that runs on session close to update/create daily reports (daily_reports/{yyyy-mm-dd}) by summarizing income and product counts. The report tracks total payable.
- Authentication and Roles: Implement email/password-based login with user roles (admin/staff), defining permissions such as full CRUD for admins and restricted access for staff.

## Style Guidelines:

- Primary color: A vibrant blue (#42A5F5), inspired by the energetic and engaging environment of an arcade, creating a lively atmosphere.
- Background color: A desaturated, light blue (#E3F2FD) to provide a clean and unobtrusive backdrop that allows the primary color to stand out.
- Accent color: A complementary purple (#9C27B0) for interactive elements and highlights, ensuring these elements are visually distinct.
- Body font: 'PT Sans', a humanist sans-serif for readability and modern feel.
- Headline font: 'Space Grotesk', a contemporary sans-serif for titles.
- Use consistent, clean, and playful icons throughout the app to represent different functions and entities, such as stations, products, and session actions.
- Incorporate subtle animations and transitions for user interactions to enhance the user experience and provide visual feedback, like loading spinners or confirmation animations.