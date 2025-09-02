import { BugReport, CheckCircle } from '@mui/icons-material';
import { Box, Button, Typography, Alert } from '@mui/material';
import { useState } from 'react';

const ErrorTestComponent = () => {
  const [shouldThrowError, setShouldThrowError] = useState(false);

  if (shouldThrowError) {
    throw new Error(
      'Error de prueba del Error Boundary - Esto es intencional para demostrar el manejo de errores',
    );
  }

  const triggerError = () => {
    setShouldThrowError(true);
  };

  const triggerAsyncError = async () => {
    // Simular un error asíncrono
    try {
      throw new Error('Error asíncrono de prueba');
    } catch (error) {
      console.error('Error capturado:', error);
    }
  };

  return (
    <Box sx={{ p: 3, textAlign: 'center' }}>
      <Typography variant="h5" gutterBottom>
        Pruebas de Error Boundary
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        Estos botones son para probar el sistema de manejo de errores. El Error Boundary debería
        capturar los errores y mostrar una UI de fallback.
      </Alert>

      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button variant="contained" color="error" onClick={triggerError} startIcon={<BugReport />}>
          Lanzar Error de Componente
        </Button>

        <Button
          variant="outlined"
          color="warning"
          onClick={triggerAsyncError}
          startIcon={<CheckCircle />}
        >
          Error Asíncrono (Console)
        </Button>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        El primer botón lanzará un error que será capturado por el Error Boundary. El segundo simula
        un error asíncrono que aparecerá en la consola.
      </Typography>
    </Box>
  );
};

export default ErrorTestComponent;
