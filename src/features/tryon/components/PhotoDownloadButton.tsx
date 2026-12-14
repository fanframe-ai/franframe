import { useEffect, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { prepareGenerationPhoto, savePhoto } from '@/features/tryon/download';

function SavePhotoDialog({ file, onClose }: { file: File; onClose: () => void }) {
  const [url, setUrl] = useState('');
  const [sharing, setSharing] = useState(false);
  const canShare = typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] });

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  async function sharePhoto() {
    setSharing(true);
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        toast({ title: 'Compartilhamento indisponível', variant: 'destructive' });
      }
    } finally {
      setSharing(false);
    }
  }

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="z-[60] w-[calc(100%-2rem)] max-w-sm max-h-[90dvh] overflow-y-auto rounded-lg">
        <DialogTitle>Salvar foto</DialogTitle>
        <DialogDescription>Se o download estiver bloqueado, toque e segure a foto ou clique nela com o botão direito para salvar.</DialogDescription>
        {url && <img src={url} alt="Foto para salvar" className="max-h-[45dvh] w-full rounded-md object-contain" />}
        {url && <Button asChild>
          <a href={url} download={file.name}><Download aria-hidden="true" />Baixar arquivo</a>
        </Button>}
        {canShare && <Button variant="outline" disabled={sharing} onClick={() => void sharePhoto()}>
          <Share2 aria-hidden="true" />Compartilhar foto
        </Button>}
        <Button variant="ghost" onClick={onClose}>Voltar</Button>
      </DialogContent>
    </Dialog>
  );
}

type PhotoDownloadButtonProps = Pick<ButtonProps, 'className' | 'style' | 'size' | 'variant'> & {
  teamSlug: string;
  generationId: string;
  watermark?: string | null;
};

export function PhotoDownloadButton({ teamSlug, generationId, watermark, size, ...buttonProps }: PhotoDownloadButtonProps) {
  const [preparing, setPreparing] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);

  async function handleDownload() {
    setPreparing(true);
    try {
      const file = await prepareGenerationPhoto(teamSlug, generationId, `${teamSlug}-${generationId.slice(0, 8)}.png`, watermark);
      const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      // Embedded browsers can silently block downloads. Keep a saveable preview in that case.
      if (window.self !== window.top || ios) setPhoto(file);
      else savePhoto(file);
    } catch {
      toast({ title: 'Erro no download', description: 'Não foi possível preparar a foto. Tente novamente.', variant: 'destructive' });
    } finally {
      setPreparing(false);
    }
  }

  return (
    <>
      <Button type="button" size={size} {...buttonProps} onClick={() => void handleDownload()}
        disabled={preparing} aria-label={preparing ? 'Preparando foto' : 'Baixar Foto'}>
        <Download aria-hidden="true" />
        {size !== 'icon' && (preparing ? 'Preparando foto...' : 'Baixar Foto')}
      </Button>
      {photo && <SavePhotoDialog file={photo} onClose={() => setPhoto(null)} />}
    </>
  );
}
