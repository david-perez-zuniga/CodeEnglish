import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import {
  canPromptInstall,
  isStandalone,
  promptInstall,
  subscribeInstallState,
} from '../../utils/pwa';
import {
  InstallActions,
  InstallCard,
  InstallCloseButton,
  InstallIcon,
  InstallList,
  InstallOverlay,
  InstallText,
  InstallTitle,
  SidebarInstallButton,
  TabInstallButton,
} from './styles';

export interface InstallAppButtonProps {
  variant?: 'sidebar' | 'tab';
}

// Botón "Descargar app": usa el prompt nativo de instalación PWA cuando el
// navegador lo ofrece y, si no, muestra instrucciones para instalar a mano.
export const InstallAppButton = ({ variant = 'sidebar' }: InstallAppButtonProps) => {
  const [installed, setInstalled] = useState(() => isStandalone());
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(
    () =>
      subscribeInstallState(() => {
        setInstalled(isStandalone());
      }),
    [],
  );

  useEffect(() => {
    if (!helpOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setHelpOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [helpOpen]);

  if (installed) return null;

  const handleClick = async () => {
    if (canPromptInstall()) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') setInstalled(isStandalone());
      if (outcome === 'unavailable') setHelpOpen(true);
      return;
    }
    setHelpOpen(true);
  };

  return (
    <>
      {variant === 'tab' ? (
        <TabInstallButton
          type="button"
          onClick={() => void handleClick()}
          aria-label="Descargar app"
          title="Descargar app"
        >
          <Download size={19} />
          <span>Descargar app</span>
        </TabInstallButton>
      ) : (
        <SidebarInstallButton
          type="button"
          onClick={() => void handleClick()}
          title="Descargar app"
        >
          <Download size={18} />
          <span>Descargar app</span>
        </SidebarInstallButton>
      )}

      {helpOpen && (
        <InstallOverlay role="presentation" onClick={() => setHelpOpen(false)}>
          <InstallCard
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-app-title"
            onClick={(event) => event.stopPropagation()}
          >
            <InstallIcon>
              <Download size={24} />
            </InstallIcon>
            <InstallTitle id="install-app-title">Descargar app</InstallTitle>
            <InstallText>
              Instalá CodeEnglish como aplicación para abrirla sin el navegador:
            </InstallText>
            <InstallList>
              <li>
                En Chrome o Edge: abrí el menú del navegador (⋮) y elegí «Instalar app» o
                «Agregar a la pantalla principal».
              </li>
              <li>En iPhone o iPad (Safari): tocá Compartir y luego «Agregar a inicio».</li>
              <li>Si ya la instalaste, abrila desde tu escritorio o menú de aplicaciones.</li>
            </InstallList>
            <InstallActions>
              <InstallCloseButton type="button" autoFocus onClick={() => setHelpOpen(false)}>
                <X size={16} />
                Entendido
              </InstallCloseButton>
            </InstallActions>
          </InstallCard>
        </InstallOverlay>
      )}
    </>
  );
};
