import { useState } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Paper,
} from '@mui/material';
import {
  Settings,
  Category,
  Warning,
  ListAlt,
} from '@mui/icons-material';
import TiposRespuestaTab from './TiposRespuestaTab';
import NivelesRiesgoTab from './NivelesRiesgoTab';
import GruposTipoTab from './GruposTipoTab';

const TabPanel = ({ children, value, index }) => (
  <div hidden={value !== index} style={{ paddingTop: 16 }}>
    {value === index && children}
  </div>
);

const MaestrosPage = () => {
  const [tabActual, setTabActual] = useState(0);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Settings color="primary" sx={{ fontSize: 32 }} />
        <Typography variant="h5" fontWeight={600}>
          Configuración de Maestros
        </Typography>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 2 }}>
        <Tabs
          value={tabActual}
          onChange={(e, newValue) => setTabActual(newValue)}
          variant="fullWidth"
        >
          <Tab icon={<ListAlt />} label="Tipos de Respuesta" iconPosition="start" />
          <Tab icon={<Warning />} label="Niveles de Riesgo" iconPosition="start" />
          <Tab icon={<Category />} label="Grupos de Tipo" iconPosition="start" />
        </Tabs>
      </Paper>

      {/* Contenido de cada tab */}
      <TabPanel value={tabActual} index={0}>
        <TiposRespuestaTab />
      </TabPanel>
      <TabPanel value={tabActual} index={1}>
        <NivelesRiesgoTab />
      </TabPanel>
      <TabPanel value={tabActual} index={2}>
        <GruposTipoTab />
      </TabPanel>
    </Box>
  );
};

export default MaestrosPage;









