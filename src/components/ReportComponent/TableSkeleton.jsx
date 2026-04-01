import { Box, Skeleton } from '@mui/material';

const TableSkeleton = () => {
  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      {/* Header Skeleton */}
      <Box sx={{ display: 'flex', p: 1, bgcolor: 'rgba(255, 99, 34, 0.1)', mb: 1 }}>
        {[1, 2, 3, 4].map((i) => (
          <Skeleton
            key={i}
            variant="rectangular"
            width={`${100 / 4}%`}
            height={40}
            sx={{ mx: 0.5 }}
          />
        ))}
      </Box>

      {/* Rows Skeleton */}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((row) => (
        <Box
          key={row}
          sx={{
            display: 'flex',
            p: 1,
            bgcolor: row % 2 === 0 ? 'rgba(224, 255, 255, 0.4)' : 'rgba(255, 224, 224, 0.4)',
          }}
        >
          {[1, 2, 3, 4].map((cell) => (
            <Skeleton
              key={cell}
              variant="text"
              width={`${100 / 4}%`}
              height={30}
              sx={{ mx: 0.5 }}
            />
          ))}
        </Box>
      ))}
    </Box>
  );
};

export default TableSkeleton; 