import { Container, Typography, Button, Box, Link } from "@mui/material";

const NotAuthorized = () => {
  const handleGoBack = () => {
    // Replace current URL with /dashboard to ensure a clean redirect
    window.location.replace("/");
  };

  return (
    <Container
      maxWidth="xxl"
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        textAlign: "center",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        borderRadius: 2,
        boxShadow: 3,
        padding: 4,
      }}
    >
      <Box>
        <Typography variant="h1" color="error" sx={{ fontWeight: "bold", mb: 2 }}>
          Not Authorized
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          You do not have access to this page.
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          Please contact the {" "}
          <Link
            href="mailto:Vijay.Sharma@partners.airindiaexpress.com"
            sx={{
              color: "#1976d2",
              textDecoration: "underline",
              "&:hover": {
                color: "#115293",
                textDecoration: "underline",
              },
            }}
          >
            administrator
          </Link>
          {" "}to get access this page.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={handleGoBack}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Box>
    </Container>
  );
};

export default NotAuthorized;