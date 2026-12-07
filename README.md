# WireMock - Top-Down Integration Testing Demo

## Project Overview

This project demonstrates how **WireMock** can be used for stubbing in Top-Down Integration Testing.

The scenario consists of an Order Service that depends on an external Payment Service. Since the Payment Service is not implemented, WireMock simulates its behavior by returning predefined responses based on the incoming requests.

A simple web dashboard allows users to execute test scenarios and visualize WireMock's configured mappings and received requests.

## Objectives

- Demonstrate the use of WireMock as a service stub.
- Simulate an external service that has not yet been implemented.
- Test different payment scenarios through the Order Service.
- Visualize request matching, HTTP responses, mappings, and the WireMock Request Journal.
- Show how stubbing supports Top-Down Integration Testing.

## Architecture

The application follows this communication flow:

```text
Web Dashboard
     |
     v
Order Service (Node.js + Express)
     |
     v
WireMock (Payment Service Stub)
     |
     +---- Laptop     -> HTTP 200 APPROVED
     |
     +---- Headphones -> HTTP 402 REJECTED
```

The Order Service processes orders and sends payment requests to WireMock instead of a real Payment Service.

## Technologies Used

- Node.js
- Express.js
- WireMock Standalone 3.13.2
- Java
- HTML, CSS, and JavaScript
- PowerShell for testing API requests

## Project Structure

```text
wiremock-top-down-stubbing-demo/
│
├── order-service/
│   ├── public/
│   │   └── index.html
│   ├── index.js
│   ├── package.json
│   └── package-lock.json
│
├── wiremock/
│   ├── mappings/
│   │   ├── payment-approved.json
│   │   └── payment-rejected.json
│   │
│   └── __files/
│       ├── approved-response.json
│       └── rejected-response.json
│
├── screenshots/
├── .gitignore
└── README.md
```

## Requirements

Before running the project, make sure you have installed:

- Java (compatible with WireMock)
- Node.js and npm
- Git (optional, for cloning the repository)

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd wiremock-top-down-stubbing-demo
```

### 2. Download WireMock

Download the WireMock Standalone 3.13.2 JAR file from Maven Central:

https://repo1.maven.org/maven2/org/wiremock/wiremock-standalone/3.13.2/wiremock-standalone-3.13.2.jar

Place the downloaded JAR file in the project's root directory.

### 3. Install Order Service dependencies

Open a terminal in the project root and execute:

```bash
cd order-service
npm install
```

## Running the Application

The application requires two running services.

### 1. Start WireMock

Open a terminal in the project root directory and execute:

```bash
java -jar wiremock-standalone-3.13.2.jar --port 8080 --root-dir ./wiremock
```

WireMock will start on port `8080` and automatically load the mappings and response files from the `wiremock` directory.

The configured stubs can be inspected through:

```text
http://localhost:8080/__admin/mappings
```

### 2. Start Order Service

Open another terminal and execute:

```bash
cd order-service
node index.js
```

The Order Service will run on:

```text
http://localhost:3000
```

### 3. Open the Dashboard

Open the following address in your browser:

http://localhost:3000

The dashboard allows users to execute payment scenarios and inspect WireMock activity.

## Test Scenarios

Two payment scenarios are configured.

### Scenario 1: Successful Payment

**Request:**

```json
{
  "product": "Laptop",
  "amount": 850
}
```

WireMock matches the request using the JSONPath condition:

```text
$.product = Laptop
```

**Simulated response:**

HTTP `200 OK`

```json
{
  "paymentStatus": "APPROVED",
  "transactionId": "TXN-10001",
  "message": "Payment successfully processed"
}
```

The Order Service returns a confirmed order.

### Scenario 2: Rejected Payment

**Request:**

```json
{
  "product": "Headphones",
  "amount": 100
}
```

WireMock matches the request using the JSONPath condition:

```text
$.product = Headphones
```

**Simulated response:**

HTTP `402 Payment Required`

```json
{
  "paymentStatus": "REJECTED",
  "transactionId": "TXN-10002",
  "message": "Insufficient funds"
}
```

The Order Service handles the rejection and returns HTTP `502 Bad Gateway` with a failed order status.

## How WireMock Works in This Project

WireMock uses two main configuration elements:

**1. Mappings**

Mappings define which incoming requests should be matched and what HTTP response should be returned.

In this project, each mapping checks the product field in the JSON request using JSONPath.

**2. Response Files**

The `__files` directory contains the JSON response bodies returned by WireMock when a mapping matches.

WireMock also provides a Request Journal, which records incoming requests and their responses. The dashboard uses this information to visualize the testing activity.

## Relationship with Top-Down Integration Testing

Top-Down Integration Testing consists of testing higher-level components before all lower-level dependencies