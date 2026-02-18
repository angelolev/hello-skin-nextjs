import clsx from 'clsx'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
} from '@/components/ui/Modal'

interface ModalComponentProps {
  isOpen: boolean
  onOpen?: () => void
  onClose: () => void
  isDark?: boolean
  sizes?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full' | '2xl' | '3xl' | '4xl' | '6xl' | '8xl'
  closeOnOverlayClick?: boolean
  isFullHeight?: boolean
  children?: React.ReactNode
  headingText?: string
  isShowClose?: boolean
  isCentered?: boolean
  stylesProps?: React.CSSProperties
  e2eTitle: string
  onOverlayClick?: () => void
  headerBorder?: boolean
  width?: string
  closeSx?: React.CSSProperties
}

const ModalComponent: React.FC<ModalComponentProps> = ({
  isOpen,
  onClose,
  closeOnOverlayClick = true,
  sizes = 'sm',
  children,
  headingText,
  isShowClose = true,
  isCentered = true,
  stylesProps,
  e2eTitle,
  headerBorder = false,
  onOverlayClick,
  width,
}) => {
  return (
    <Modal
      size={sizes}
      closeOnOverlayClick={closeOnOverlayClick}
      isOpen={isOpen}
      onClose={onClose}
      isCentered={isCentered}
      onOverlayClick={onOverlayClick}
    >
      <ModalContent
        style={{
          ...stylesProps,
          width: width || undefined,
          maxWidth: width || undefined,
        }}
        data-e2e={e2eTitle}
        className={clsx(width && `lg:w-[${width}] lg:max-w-[${width}]`)}
      >
        {headingText && (
          <ModalHeader borderBottom={headerBorder}>
            <p>{headingText}</p>
          </ModalHeader>
        )}

        <ModalBody>
          {isShowClose && <ModalCloseButton onClose={onClose} />}
          <div className="border-border-secondary">{children}</div>
        </ModalBody>
      </ModalContent>
    </Modal>
  )
}

export default ModalComponent
