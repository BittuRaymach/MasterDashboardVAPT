import React from "react";
import { Box, Typography, Button } from "@mui/material";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught in ErrorBoundary:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload(); // Refresh the page
  };
  handleHome = () => {
    window.location.href = "/"; // Redirect to the home page
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            backgroundColor: "#f8d7da",
            color: "#721c24",
            textAlign: "center",
            padding: "20px",
          }}
        >
          <Typography variant="h2" fontWeight="bold" fontFamily={"Montserrat"} color="#d32f2f">
            Oops! Something went wrong. 😞
          </Typography>
          <Typography variant="h5" sx={{ marginTop: 2 }} fontFamily={"Montserrat"}>
            We encountered an unexpected error.
          </Typography>
          <Box sx={{ display: "flex", gap: 2, justifyContent: "center", alignItems: "center", }}>
            <Button
              variant="contained"
              sx={{ marginTop: 3, backgroundColor: "#d32f2f", fontFamily: "Montserrat" }}
              onClick={this.handleReload}
            >
              Reload Page
            </Button>
            <Button
              variant="contained"
              sx={{ marginTop: 3, backgroundColor: "green", fontFamily: "Montserrat" }}
              onClick={this.handleHome}
            >
              Home Page
            </Button>
          </Box>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
