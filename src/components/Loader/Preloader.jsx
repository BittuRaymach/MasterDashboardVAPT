import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import PreloaderLogo from '../../assets/raymach-logo.png';

const Preloader = () => {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);
  if (!loading) return null;
  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#B3CA37 ',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1300,
      }}
    >
      <Box textAlign="center">
        <Box
          component="img"
          src={`${PreloaderLogo}`}
          alt="Preloader logo"
          sx={{
            width: 100,
            height: 100,
            p: 1,
            mb: 2,
            border: 5,
            borderRadius: '50%',
            borderColor: '#1D3B6F',
            animation: 'bounce 1.5s ease-in-out infinite',
          }}
        />
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            textTransform: 'uppercase',
            color: '#1D3B6F',
            fontFamily: 'Montserrat',
          }}
        >
          StatMach
        </Typography>
      </Box>
      <style>
        {`
          @keyframes bounce {
            0% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-30px);
            }
            100% {
              transform: translateY(0);
            }
          }
        `}
      </style>
    </Box>
  );
};
export default Preloader;

// import { useEffect, useState } from "react";
// import PreloaderLogo from "../../assets/raymach-logo.png";
// import { Box } from "@mui/material";

// const Preloader = () => {
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const timer = setTimeout(() => setLoading(false), 1000);
//     return () => clearTimeout(timer);
//   }, []);

//   if (!loading) return null;

//   return (
//     <div className="fixed inset-0 w-full h-full bg-[#B3CA37] flex items-center justify-center z-[1300]">
//       <div className="text-center flex flex-col items-center justify-center">
//         <Box
//           component="img"
//           src={`${PreloaderLogo}`}
//           alt="Preloader logo"
//           sx={{
//             width: 100,
//             height: 100,
//             p: 1,
//             mb: 2,
//             border: 5,
//             borderRadius: "50%",
//             borderColor: "#1D3B6F",
//             animation: "bounce 1.5s ease-in-out infinite",
//           }}
//         />
//         <h1
//           className="text-6xl font-bold uppercase text-[#1D3B6F] tracking-wider"
//           style={{ fontFamily: "Montserrat" }}
//         >
//           StatMach
//         </h1>
//       </div>
//       <style>
//         {`
//           @keyframes bounce {
//             0% { transform: translateY(0); }
//             50% { transform: translateY(-30px); }
//             100% { transform: translateY(0); }
//           }
//         `}
//       </style>
//     </div>
//   );
// };

// export default Preloader;
