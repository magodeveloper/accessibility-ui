import { CircularProgress, Box, Typography, Backdrop } from '@mui/material';
import React from 'react';

interface LoadingProps {
  size?: number;
  message?: string;
  fullScreen?: boolean;
}

// Componente optimizado con React.memo para evitar re-renders innecesarios
export const Loading = React.memo<LoadingProps>(
  ({ size = 40, message = 'Cargando...', fullScreen = false }) => {
    if (fullScreen) {
      return (
        <Backdrop
          sx={{
            color: '#fff',
            zIndex: theme => theme.zIndex.drawer + 1,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
          }}
          open={true}
        >
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={2}
          >
            <CircularProgress size={size} color="inherit" />
            {message && (
              <Typography component="output" variant="body1" color="inherit" aria-live="polite">
                {message}
              </Typography>
            )}
          </Box>
        </Backdrop>
      );
    }

    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        gap={2}
        sx={{ py: 4 }}
      >
        <CircularProgress size={size} />
        {message && (
          <Typography component="output" variant="body2" color="text.secondary" aria-live="polite">
            {message}
          </Typography>
        )}
      </Box>
    );
  },
);

Loading.displayName = 'Loading';
