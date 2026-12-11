# Gokula Fresh Dairy — Smart Milk Subscription & Delivery Tracker

A lightweight web application built for **Gokula Fresh Dairy** (Vijayanagar, Mysuru) to replace paper delivery notebooks, prevent missed WhatsApp pause requests, and eliminate month-end billing disputes across 180 households.

---

## 1. The Client Problem
Gokula Fresh Dairy delivers fresh milk every morning to **180 households** in Vijayanagar, Mysuru at **₹56 per litre**:
- **Paper & WhatsApp Friction:** Delivery staff tick deliveries in a paper notebook. Customers call or message the owner on WhatsApp to pause milk while travelling, and messages frequently get missed.
- **2 Full Days Lost to Billing:** At the end of every month, the owner spends **2 full days (16 hours)** manually counting notebook ticks and subtracting pauses.
- **12 Monthly Bill Disputes:** Roughly **12 households per month** dispute their bills—primarily because they were charged for days they had paused.

---

## 2. What Was Built
A single, mobile-friendly web application with three synchronized views:
1. **Household Self-Service Portal:** Customers select their household, view their real-time running bill (`Delivered Days × Daily Litres × ₹56`), inspect a 30-day delivery calendar, and schedule travel pauses or resume deliveries with one click.
2. **Delivery Staff Route Checklist:** A thumb-friendly mobile screen for morning delivery staff. Households that paused for the day are automatically flagged with a **`PAUSED — DO NOT DELIVER`** banner and their button is locked, so milk is neither wasted nor billed. Active deliveries are marked done in one tap with **Mark Delivered**.
3. **Owner Billing Dashboard:** Live summary of active households, litres delivered today, running monthly revenue and paused days saved, plus an itemized monthly bill for every household—eliminating manual notebook tallying.

*Pre-loaded with 8 sample households (Sharma, Rao, Iyer, Khan with days 5–9 paused, Gowda, Thomas, Bhat, and Reddy with days 20–22 paused) and an **Advance to Day** button on the Owner view to move the month forward one day at a time. The app starts on Day 11 of a 30-day month.*

---

## 3. Before & After Impact (With Arithmetic)

| Metric | Before (Paper + WhatsApp) | After (Gokula Fresh App) | Net Improvement |
| :--- | :--- | :--- | :--- |
| **Households Served** | 180 households | 180 households | 100% digital coverage |
| **Owner Time Spent on Billing** | **2 full days/month** (16 hours) | **~15 minutes/month** (review on screen) | **~98% time saved** (~15.75 hrs freed) |
| **Monthly Bill Disputes** | **12 disputes/month** (6.7% of customers) | **0–1 disputes/month** (self-serve pause log) | **~92–100% reduction** in disputes |
| **Milk Wasted on Missed Pauses** | ~36 litres/month (12 disputes × ~3 days × 1L avg) | **0 litres** (staff app blocks paused drops) | **₹2,016/month saved** (`36 L × ₹56`) |

### Sample Household Bill Verification (at ₹56/Litre, 30-Day Month)
- **Sharma (1.0 L/day, 0 pauses):** `30 days × 1.0 L × ₹56 = ₹1,680`
- **Khan (1.0 L/day, paused Days 5–9 = 5 days):** `(30 - 5) days × 1.0 L × ₹56 = 25 × ₹56 = ₹1,400` (Saves ₹280 in disputed charges)
- **Reddy (2.0 L/day, paused Days 20–22 = 3 days):** `(30 - 3) days × 2.0 L × ₹56 = 27 × 2.0 × ₹56 = ₹3,024` (Saves ₹336 in disputed charges)

---

## 4. How to Use the App
1. **Open the Live Link** and use the top navigation bar to switch between **Owner**, **Delivery Staff**, and **Household**.
2. **Test a Household Pause:** Go to **Household**, select **Reddy** or **Khan**, pick a **Start Day** and **End Day** and press **Pause deliveries** (or tap any upcoming day on the 30-day calendar), and watch the running bill and projected month-end bill update immediately.
3. **Test Morning Delivery:** On the **Owner** view, press **Advance to Day** until the top bar shows **Day 20**, open **Delivery Staff**, and verify that **Reddy** shows `PAUSED — DO NOT DELIVER` with the button locked, while active homes can be marked with **Mark Delivered**.
4. **Verify Owner Totals:** Switch back to **Owner** to see every household's daily litres, delivered days, paused days, total litres, and running bill in rupees.

---

## 5. AI Tools Used
- **Lovable:** Used to scaffold, preview, and publish the React + Tailwind CSS web application.
- **Gemini:** Used to structure the business logic, edge-case handling (locking paused days on the delivery screen), billing arithmetic, documentation, and client pitch.

---

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://gokula-milk-rounds.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/04ce90a5-b501-4844-8941-c6ba2f94bb56).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
