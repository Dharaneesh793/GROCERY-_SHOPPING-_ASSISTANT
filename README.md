# Grocery Shopping Assistant

A complete **A-to-Z Grocery Shopping Assistant** featuring both:
1. **Working Full-Stack Web Application (No Login Required)** — built with zero-dependency Node.js (`server.js`, `lib/store.js`, `public/`) with live cart management, A–Z browsing & search, smart slab-discount progress, starter bundles & saved lists, printable/downloadable Official Cash Receipts (`GSA-XXXX`), order history & reorder, and catalog management.
2. **Modular C Console Application** (`src/`, `individual_modules/`) — first-year B.Tech Information Technology mini-project using structures, arrays, loops, switch-case menus, and modular functions.

---

## Quick Start — Working Web Application (No Login)

Requires **Node.js** (no `npm install` needed):

```bash
node server.js
```

Open `http://127.0.0.1:3000` in your browser to use the full A-to-Z application immediately without any login screen.

### Run Automated Tests

```bash
node --test tests/store.test.js
```

### Web Application Capabilities (A to Z)
- **Zero-Login Express Access**: Opens straight into the store and billing workspace.
- **A–Z Catalog Browsing & Search**: Search by Product ID (`101`–`116`) or Name, filter by Category or **A–Z Index**, and sort alphabetically, by ID, or by price.
- **Smart Cart & Slab Discount Assistant**: Enforces `1–100` quantity validation and up to `30` distinct items, with live `0%` / `5%` (`Rs. 500+`) / `10%` (`Rs. 1000+`) progress and one-click smart item suggestions.
- **Official Cash Receipt (`GSA-XXXX`)**: Printable formatted receipt, **C Console Format** view, `.txt` download, and clipboard copy.
- **Quick Lists & Starter Bundles**: One-click starter baskets plus saving and reloading custom grocery lists.
- **Receipts & History**: Sales summary metrics, past receipt lookup, and one-click Reorder.
- **Catalog Manager**: Add, edit, toggle stock, delete items, or reset back to the default 16 grocery items.

---

## Project Objectives

- To design and implement a modular C application using beginner-level programming constructs.
- To provide an easy-to-use, menu-driven interface for browsing grocery items and managing a shopping cart.
- To validate user inputs such as product IDs and quantities to prevent runtime or billing errors.
- To automatically calculate item totals, subtotals, slab-based discounts, and the final payable bill.
- To generate a neatly formatted cash receipt for the customer.

---

## Features

1. **Welcome Screen**: Displays store greeting and active discount offers.
2. **Grocery Product Catalog**: Lists 16 everyday grocery items with Product ID, Name, Unit, and Price in Indian Rupees (`Rs.`).
3. **Product Selection by ID**: Lets users add single or multiple items to the cart using Product IDs and quantities.
4. **Shopping Cart Management**:
   - View all items in the cart with running subtotal.
   - Update product quantities in the cart.
   - Remove unwanted products from the cart.
5. **Input Validation**: Rejects invalid Product IDs, non-numeric inputs, and out-of-range quantities (`<= 0` or `> 100`), and handles empty-cart operations gracefully.
6. **Smart Billing & Discount Calculation**:
   - `0%` discount for subtotal below `Rs. 500.00`
   - `5%` discount for subtotal between `Rs. 500.00` and `Rs. 999.99`
   - `10%` discount for subtotal of `Rs. 1000.00` or above
7. **Formatted Cash Receipt**: Generates a printable text receipt with Receipt Number, itemized list, total items, discount breakdown, and final payable amount.
8. **Clean Exit**: Ends the session with a polite thank-you message.

---

## Technologies Used

- **Programming Language**: C (Standard C, `stdio.h`, `string.h`)
- **Compiler**: GCC (MinGW64 / GNU Compiler Collection)
- **Concepts Used**: Variables, Data Types (`int`, `float`, `char`), `printf()` / `scanf()`, `if-else`, `switch-case`, `for` & `while` loops, Arrays, Structures (`struct`), User-defined Functions, Modular Header/Source files.

---

## Team Member Module Division

| Member | Module Name | Integrated Files | Individual Demo File |
| :--- | :--- | :--- | :--- |
| **Member 1** | Grocery Product Display and Management | `src/grocery.h`, `src/grocery.c` | `individual_modules/member1_grocery.c` |
| **Member 2** | Shopping Cart and Product Selection | `src/cart.h`, `src/cart.c` | `individual_modules/member2_cart.c` |
| **Member 3** | Billing and Total Calculation | `src/billing.h`, `src/billing.c` | `individual_modules/member3_billing.c` |
| **Member 4** | Receipt Generation and Main Integration | `src/receipt.h`, `src/receipt.c`, `src/main.c` | `individual_modules/member4_receipt.c` |

---

## How to Compile

### Integrated Application (Windows / Linux / macOS with GCC)

Open a terminal in the `Grocery-Shopping-Assistant` root directory and run:

```bash
gcc -Wall -Wextra src/main.c src/grocery.c src/cart.c src/billing.c src/receipt.c -o grocery_assistant
```

*(On Windows Command Prompt / PowerShell, you may name the output `grocery_assistant.exe`.)*

### Individual Member Modules (for standalone demo)

```bash
gcc -Wall -Wextra individual_modules/member1_grocery.c -o member1_grocery
gcc -Wall -Wextra individual_modules/member2_cart.c -o member2_cart
gcc -Wall -Wextra individual_modules/member3_billing.c -o member3_billing
gcc -Wall -Wextra individual_modules/member4_receipt.c -o member4_receipt
```

---

## How to Run

### Windows
```powershell
.\grocery_assistant.exe
```

### Linux / macOS
```bash
./grocery_assistant
```

---

## Sample Output

```text
====================================================================
               WELCOME TO GROCERY SHOPPING ASSISTANT                
====================================================================
  Fresh Groceries | Affordable Prices | Smart Discount Offers       
  * 5% Discount on bills of Rs. 500 or above                        
  * 10% Discount on bills of Rs. 1000 or above                      
====================================================================

------------------------- MAIN MENU -------------------------
  1. View Available Grocery Products
  2. Add Product to Shopping Cart
  3. View Shopping Cart
  4. Update Product Quantity in Cart
  5. Remove Product from Cart
  6. View Bill Summary
  7. Generate Final Receipt & Checkout
  8. Exit
-------------------------------------------------------------
Enter your choice (1-8): 7


====================================================================
                     GROCERY SHOPPING ASSISTANT                     
                        OFFICIAL CASH RECEIPT                       
====================================================================
Receipt No. : GSA-0002
--------------------------------------------------------------------
No.  Item Name              Unit      Rate(Rs.)   Qty  Amount(Rs.)
--------------------------------------------------------------------
1    Basmati Rice           1 kg         120.00     4       480.00
2    Coffee Powder          200 g        180.00     2       360.00
3    Toor Dal               1 kg         150.00     2       300.00
--------------------------------------------------------------------
Total Items Purchased:                               8
Subtotal:                                        Rs.    1140.00
Discount:                              (10%)   - Rs.     114.00
====================================================================
FINAL PAYABLE AMOUNT:                            Rs.    1026.00
====================================================================
            Thank you for shopping with us! Visit again!            
====================================================================

Checkout complete! Your cart is now cleared for a new order.
```

---

## Project Structure

```text
Grocery-Shopping-Assistant/
├── server.js
├── package.json
├── lib/
│   └── store.js
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── tests/
│   └── store.test.js
├── src/
│   ├── main.c
│   ├── grocery.c
│   ├── grocery.h
│   ├── cart.c
│   ├── cart.h
│   ├── billing.c
│   ├── billing.h
│   ├── receipt.c
│   └── receipt.h
├── individual_modules/
│   ├── member1_grocery.c
│   ├── member2_cart.c
│   ├── member3_billing.c
│   └── member4_receipt.c
├── report/
│   ├── Grocery_Shopping_Assistant_Report.pdf
│   └── Grocery_Shopping_Assistant_Report.docx
├── README.md
└── .gitignore
```
