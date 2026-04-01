import { Box, Typography } from "@mui/material";

const FormulaDisplay = ({ formula, accentColor }) => {
  const operatorSymbols = {
    divide: "÷",
    multiply: "×",
    subtract: "−",
    add: "+",
    equals: "=",
  };

  return (
    <Box
      sx={{
        bgcolor: "#1e293b",
        border: "1px solid #334155",
        borderRadius: 3,
        p: 2.5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        {/* Components */}
        {formula.components.map((component, index) => (
          <Box key={index} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                px: 2,
                py: 1,
                borderRadius: 2.5,
                minWidth: "100px",
                bgcolor: "#0f172a",
                border: "1px solid #334155",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: "#7588A3", fontWeight: 500, fontSize: "0.7rem", fontFamily: "Montserrat", textTransform: "uppercase" }}
              >
                {component.label}
              </Typography>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, color: "#F8FAFC", lineHeight: 1.2, fontFamily: "Montserrat", }}
              >
                {component.value}
              </Typography>
            </Box>

            {/* Operator */}
            {index < formula.components.length - 1 && (
              <Typography
                variant="h4"
                sx={{ color: "#64748b", fontWeight: 300,  mx: 1 }}
              >
                {formula.operator === "add" ? "+" : operatorSymbols[formula.operator]}
              </Typography>
            )}
          </Box>
        ))}

        {/* Equals */}
        <Typography
          variant="h4"
          sx={{ color: "#64748b", fontWeight: 300, mx: 1 }}
        >
          =
        </Typography>

        {/* Result Pill */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            px: 2,
            py: 1,
            borderRadius: 2.5,
            minWidth: "110px",
            bgcolor: accentColor,
            boxShadow: `0 0 15px ${accentColor}40`,
            border: "1px solid",
            borderColor: "rgba(255,255,255,0.2)",
          }}
        >
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.8)", fontWeight: 600, fontSize: "0.7rem", fontFamily: "Montserrat", }}>
            RESULT
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 800, color: "#F8FAFC", lineHeight: 1.2, fontFamily: "Montserrat", }}>
            {formula.result}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default FormulaDisplay;