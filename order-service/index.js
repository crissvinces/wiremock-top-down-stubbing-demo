
const express = require("express");
const path = require("path")
const app = express();
const PORT = 3000;

// Middleware to read JSON requests
app.use(express.json());
// Serve the frontend
app.use(express.static(path.join(__dirname, "public")));

// Proxy requests to WireMock Admin API
app.use("/wiremock/admin", async (req, res) => {
    try {
        const targetPath = req.originalUrl.replace(
            "/wiremock/admin",
            "/__admin"
        );

        const wiremockResponse = await fetch(
            `http://localhost:8080${targetPath}`
        );

        const responseBody = await wiremockResponse.text();

        res.status(wiremockResponse.status)
            .type("application/json")
            .send(responseBody);

    } catch (error) {
        res.status(503).json({
            message: "Could not connect to WireMock",
            error: error.message
        });
    }
});

// Create an order and request payment processing
app.post("/orders", async (req, res) => {
    try {
        const { product, amount } = req.body;

        if (!product || !amount || amount <= 0) {
            return res.status(400).json({
                message: "Invalid order information"
            });
        }

        console.log(`Processing order for: ${product}`);

        // Request payment processing from the external service
        const paymentResponse = await fetch(
            "http://localhost:8080/payments",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    product,
                    amount
                })
            }
        );

        const paymentData = await paymentResponse.json();

        if (!paymentResponse.ok) {
            return res.status(502).json({
                orderStatus: "FAILED",
                message: "Payment service rejected the request",
                payment: paymentData
            });
        }

        return res.status(200).json({
            orderStatus: "CONFIRMED",
            message: "Order processed successfully",
            payment: paymentData
        });

    } catch (error) {
        console.error("Error processing order:", error.message);

        return res.status(503).json({
            orderStatus: "PENDING",
            message: "Payment service is unavailable"
        });
    }
});

// Health check
app.get("/health", (req, res) => {
    res.json({
        status: "Order Service is running"
    });
});

app.listen(PORT, () => {
    console.log(`Order Service running at http://localhost:${PORT}`);
});
