# MilGaya --- Lost & Found, Reconnected

**Product Requirements Document (PRD)**\
**Version:** 1.0\
**Status:** Hackathon MVP\
**Initial coverage:** Rawalpindi and Islamabad, Pakistan

------------------------------------------------------------------------

## 1. Product Overview

MilGaya is a web-based lost-and-found platform that helps people
reconnect lost belongings with the people who found them.

Users can publish lost-item or found-item reports, browse and search
reports, receive AI-assisted suggestions for possible matches, and
submit claims to verify ownership. The platform is designed to make the
process more organized, accessible, and trustworthy than scattered
social-media posts or informal messages.

The hackathon build will focus on a reliable, demonstrable MVP rather
than a large production platform.

## 2. Problem Statement

When someone loses an item, they often depend on social-media posts,
community groups, or word of mouth. People who find belongings may not
know where to report them. As a result:

-   Lost and found information is scattered across different platforms.
-   People may not discover relevant reports.
-   Similar reports are difficult to compare manually.
-   Ownership claims can be difficult to manage safely.

MilGaya brings lost and found reports into one searchable platform and
uses AI to suggest potentially related reports.

## 3. Product Goal

Build a responsive web application in which a user can:

1.  Create a lost-item or found-item report.
2.  Browse and search reports.
3.  See possible matches between lost and found reports.
4.  Submit a claim for a found item.
5.  Review and approve or reject a claim if they reported the found
    item.
6.  Mark an item as returned when the handover is complete.

**MVP success criterion:** A complete demo can be performed from
reporting a lost item through discovering a possible match, submitting a
claim, approving it, and marking the item as returned.

## 4. Target Users

MilGaya is intended for everyone in the initial coverage area,
including:

-   Students
-   Citizens and residents
-   Businesses
-   Educational institutions and other organizations

No user group requires a separate portal in the MVP.

## 5. Initial Coverage

The initial launch and hackathon demonstration will focus on:

-   Rawalpindi
-   Islamabad

Users should select a city and provide an area or locality when
submitting a report. The MVP does not require GPS or live location
tracking.

## 6. Core User Journeys

### 6.1 Report a Lost Item

1.  User opens the report form.
2.  User selects **Lost**.
3.  User enters the item title, category, description, colour, city,
    area, and approximate date.
4.  User may upload an item photo.
5.  User submits the report.
6.  The report is saved and becomes available in the platform.

### 6.2 Report a Found Item

1.  User opens the report form.
2.  User selects **Found**.
3.  User enters the available item details and location information.
4.  User may upload a photo.
5.  User submits the report.
6.  The report is saved and can be considered for possible matches.

### 6.3 Discover a Potential Match

1.  A lost or found report is created.
2.  The system compares it with reports of the opposite type.
3.  Gemini evaluates relevant details and returns possible matches with
    a short explanation.
4.  The platform displays suggestions as **potential matches**, not
    confirmed matches.
5.  Users can inspect the suggested reports.

If Gemini is unavailable or returns an unusable response, the system
uses a basic rule-based comparison of available fields.

### 6.4 Submit and Review a Claim

1.  A user opens a found-item report.
2.  The user submits a claim explaining why they believe the item
    belongs to them.
3.  The claim is sent to the user who reported the item as found.
4.  The finder reviews the claim and approves or rejects it.
5.  The platform updates the claim status.
6.  Once the item has been handed over, the report can be marked as
    returned.

Private verification details must not be displayed publicly.

## 7. MVP Functional Requirements

### 7.1 Landing / Home

-   Introduce MilGaya and explain its purpose.
-   Provide clear entry points to explore reports and report an item.
-   Use the approved Google Stitch design.

### 7.2 Explore Lost & Found

-   Display available lost and found reports.
-   Allow filtering by report type: Lost or Found.
-   Allow filtering by category and city.
-   Provide text search across relevant report information.
-   Show useful report information, including image when available,
    title, location, date, and status.

### 7.3 Report Item

Use one reusable form for both Lost and Found reports.

Required or supported fields:

-   Report type: Lost or Found
-   Item title
-   Category
-   Description
-   Colour
-   City
-   Area / locality
-   Approximate date
-   Optional photo

Validate required fields and provide clear success or error feedback.

### 7.4 Item Details

-   Show the item's report information.
-   Show its current status.
-   Provide an appropriate action to submit a claim when the report is
    Found.
-   Display potential matches where available.

### 7.5 Potential Matches

-   Show reports that may correspond to the selected report.
-   Display the matched report and a concise explanation of why it was
    suggested.
-   Make it clear that AI suggestions are not proof of ownership.
-   Allow the user to open the suggested report.

### 7.6 User Dashboard

-   Show the signed-in user's own reports.
-   Show report type and current status.
-   Provide access to relevant claims and report details.

### 7.7 Claims Management

-   Show claims associated with the user's found reports.
-   Allow the finder to approve or reject a claim.
-   Display claim status clearly.
-   Keep private verification information restricted to the relevant
    parties.

## 8. Item and Claim Statuses

### Item status

-   **Open:** The report is active and no successful handover has been
    recorded.
-   **Matched:** A possible relationship has been identified or a claim
    is under review. This status must not imply confirmed ownership.
-   **Returned:** The item has been handed back and the report is
    closed.

### Claim status

-   **Pending:** Awaiting the finder's decision.
-   **Approved:** The finder has approved the claim.
-   **Rejected:** The finder has rejected the claim.

The item should only be marked **Returned** after the handover is
confirmed by the relevant user.

## 9. AI Matching Requirements

Gemini will be used to compare a report against reports of the opposite
type.

The matching process should consider available information such as:

-   Item title and category
-   Description and distinguishing characteristics
-   Colour
-   City and area
-   Approximate date
-   Photo information, only if image analysis is implemented within the
    available time

The AI response should provide:

-   The candidate report identifier
-   A match assessment or relevance score, if reliably available
-   A short, understandable explanation based on the supplied report
    details

Important safeguards:

-   AI results are suggestions only.
-   Never tell a user that two reports are definitely the same item.
-   Do not expose private claim or verification information in matching
    results.
-   Handle missing, invalid, or unavailable Gemini responses gracefully.
-   Use rule-based matching as a fallback so the core demo remains
    functional.

## 10. Data Model

Use Supabase PostgreSQL for the MVP.

### 10.1 `items`

Stores lost and found reports.

Suggested fields:

  Field           Purpose
  --------------- ----------------------------------
  `id`            Unique report identifier
  `user_id`       User who created the report
  `type`          `lost` or `found`
  `title`         Item title
  `category`      Item category
  `description`   Item description
  `color`         Item colour
  `city`          Rawalpindi or Islamabad
  `area`          Area or locality
  `approx_date`   Approximate lost/found date
  `image_url`     Optional uploaded image URL
  `status`        `open`, `matched`, or `returned`
  `created_at`    Creation timestamp
  `updated_at`    Last update timestamp

### 10.2 `matches`

Stores AI-generated or rule-based potential matches.

  Field             Purpose
  ----------------- ---------------------------------
  `id`              Unique match identifier
  `lost_item_id`    Related lost report
  `found_item_id`   Related found report
  `score`           Optional relevance score
  `explanation`     Short reason for the suggestion
  `source`          `gemini` or `rule_based`
  `created_at`      Creation timestamp

### 10.3 `claims`

Stores ownership claims for found reports.

  Field                    Purpose
  ------------------------ -------------------------------------------
  `id`                     Unique claim identifier
  `item_id`                Found-item report being claimed
  `claimant_id`            User submitting the claim
  `message`                Claim explanation
  `verification_details`   Private details supplied for verification
  `status`                 `pending`, `approved`, or `rejected`
  `created_at`             Creation timestamp
  `updated_at`             Last update timestamp

Use Supabase Auth for user identity. Do not store passwords directly in
application tables.

## 11. Technology Stack

  Layer              Technology
  ------------------ ----------------------
  UI design source   Google Stitch export
  Frontend           React
  Backend services   Supabase
  Authentication     Supabase Auth
  Database           Supabase PostgreSQL
  Image storage      Supabase Storage
  AI matching        Google Gemini API
  Source control     GitHub
  Deployment         Vercel

The Gemini API key must remain server-side and must not be exposed in
frontend code or committed to the repository.

## 12. Security and Privacy

-   Users should authenticate before creating reports or claims.
-   Users may view public report information.
-   Users should only edit or manage their own reports.
-   Only the finder who owns a found report should be able to approve or
    reject claims for that report.
-   Claimants should be able to view their own claims.
-   Private verification details must only be accessible to the claimant
    and the relevant finder.
-   Configure Supabase Row Level Security (RLS) policies for protected
    data.
-   Validate user input and uploaded files.
-   Never expose API keys in client-side code.

## 13. UI / UX Requirements

The Google Stitch export is the visual source of truth for the MVP.

Antigravity should:

-   Preserve the approved Stitch visual direction and screen layouts.
-   Convert the exported screens into a consistent React application.
-   Reuse common components where practical.
-   Maintain consistent navigation, spacing, typography, colours, cards,
    and buttons.
-   Ensure responsive behaviour on desktop and mobile.
-   Use meaningful loading, empty, success, and error states.
-   Avoid unnecessary redesigns or additional features.

### Approved visual direction

-   Warm minimal and premium monochrome appearance.
-   Background: `#FAF8F4`
-   Cards: `#FFFFFF`
-   Secondary surfaces: `#F0EDE7`
-   Primary text: `#34312E`
-   Secondary text: `#81766D`
-   Primary accent: `#B97857`
-   Supporting warm accent: `#9B795F`
-   Soft highlight: `#D5BBA5`
-   Borders: `#E7E1D8`

Buttons should be compact, capsule/pill-shaped, and sized to their
content. Avoid rectangular buttons, unnecessarily stretched CTAs, and
blue or emerald-green colour schemes.

## 14. MVP Scope and Exclusions

The hackathon MVP must remain achievable within approximately **3.5
hours (210 minutes)**.

### Included

-   Responsive web application
-   Landing page
-   Explore and search reports
-   Reusable Lost / Found reporting form
-   Item details
-   Potential match suggestions
-   User dashboard
-   Claims submission and management
-   Supabase authentication, database, and image storage
-   Gemini matching with rule-based fallback
-   Basic validation and security policies
-   Working end-to-end demonstration

### Explicitly excluded from this MVP

-   Native Android or iOS applications
-   GPS tracking or live maps
-   WhatsApp, SMS, or email notification integrations
-   Payments
-   Facial recognition
-   Complex identity or ownership verification systems
-   Separate portals for different user groups
-   Advanced administrative dashboard
-   Nationwide live coverage
-   Real-time chat
-   Complex notification systems
-   Other features that are not necessary for the core demonstration

Any feature not listed under the included scope should be treated as out
of scope unless it is essential to make an included workflow function.

## 15. Suggested Implementation Order

1.  Inspect the PRD and all exported Stitch screens.
2.  Set up the React project and dependencies.
3.  Integrate the Stitch UI while preserving its design.
4.  Configure Supabase and create the database tables.
5.  Implement authentication and protected actions.
6.  Implement report creation, browsing, search, filters, and item
    details.
7.  Implement claims submission and finder decisions.
8.  Integrate Gemini matching and rule-based fallback.
9.  Test the complete end-to-end flow.
10. Deploy and prepare the hackathon demonstration.

Prioritize a working end-to-end application over polishing secondary
details.

## 16. Acceptance Criteria

The MVP is ready for demonstration when:

-   A user can sign in.
-   A user can create a Lost report.
-   A user can create a Found report.
-   Reports appear in Explore.
-   Search and basic filters work.
-   Users can open item details.
-   The system can suggest potential Lost / Found matches.
-   Gemini failure does not break the matching workflow.
-   A user can submit a claim for a Found report.
-   The finder can approve or reject the claim.
-   The item can be marked Returned after handover.
-   Users cannot access or modify another user's protected information.
-   The application works on common desktop and mobile screen sizes.
-   The main demo journey can be completed reliably.

------------------------------------------------------------------------

**Product principle:** Keep MilGaya simple, useful, and trustworthy. The
priority is to reconnect people with their belongings through a smooth
reporting, matching, and claim process---not to build every possible
feature in the first version.
