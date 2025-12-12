import React, { useState, useRef } from 'react';
import { X, Upload, Plus, Calendar, Image as ImageIcon, Truck } from 'lucide-react';
import { Order, RibbonType } from '../types';

interface OrderFormProps {
  isOpen: boolean;
  onClose: () => void;
  // Alterado para aceitar arquivos opcionais junto com os dados do pedido
  onAddOrder: (order: Omit<Order, 'id' | 'createdAt'>, imageFile?: File, pdfFile?: File) => Promise<void>;
}

const OrderForm: React.FC<OrderFormProps> = ({ isOpen, onClose, onAddOrder }) => {
  const [orderNumber, setOrderNumber] = useState('');
  const [quantity, setQuantity] = useState<number>(0);
  const [size, setSize] = useState('50mm');
  const [ribbonType, setRibbonType] = useState<RibbonType>('simples');
  const [ribbonColor, setRibbonColor] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // States for files
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await onAddOrder({
        orderNumber,
        quantity,
        size,
        ribbonType,
        ribbonColor: ribbonType === 'simples' ? ribbonColor : undefined,
        // Passamos apenas os nomes aqui, as URLs serão geradas pelo App após salvar no DB
        pdfFileName: selectedPdf?.name,
        imageName: selectedImage?.name,
        eventDate,
        deliveryDate
      }, selectedImage || undefined, selectedPdf || undefined);

      // Reset and close
      setOrderNumber('');
      setQuantity(0);
      setSize('50mm');
      setRibbonType('simples');
      setRibbonColor('');
      setEventDate('');
      setDeliveryDate('');
      setSelectedPdf(null);
      setSelectedImage(null);
      onClose();
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      alert("Erro ao salvar pedido. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedPdf(e.target.files[0]);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedImage(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gray-900 px-6 py-4 flex justify-between items-center flex-shrink-0">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Plus size={20} className="text-yellow-400" />
            Novo Pedido
          </h2>
          <button onClick={onClose} disabled={isSubmitting} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Form Body - Scrollable */}
        <div className="overflow-y-auto p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Número do Pedido</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                  placeholder="Ex: #12345"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade</label>
                <input
                  type="number"
                  required
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                  value={quantity || ''}
                  onChange={(e) => setQuantity(parseInt(e.target.value))}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tamanho da Medalha</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none bg-white"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="35mm">35mm</option>
                  <option value="40mm">40mm</option>
                  <option value="50mm">50mm</option>
                  <option value="60mm">60mm</option>
                  <option value="70mm">70mm</option>
                  <option value="80mm">80mm</option>
                  <option value="Personalizado">Personalizado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <Calendar size={14} className="text-gray-500"/>
                  Data do Evento
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all bg-white"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Delivery Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                <Truck size={14} className="text-gray-500"/>
                Data de Entrega
              </label>
              <input
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all bg-white"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            {/* Ribbon Logic */}
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <label className="block text-sm font-medium text-gray-700 mb-2">Estilo da Fita</label>
              <div className="flex gap-4 mb-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="ribbonType"
                    value="simples"
                    checked={ribbonType === 'simples'}
                    onChange={() => setRibbonType('simples')}
                    disabled={isSubmitting}
                    className="w-4 h-4 text-yellow-500 focus:ring-yellow-400 border-gray-300"
                  />
                  <span className="text-gray-700">Faixa Simples</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="ribbonType"
                    value="personalizada"
                    checked={ribbonType === 'personalizada'}
                    onChange={() => setRibbonType('personalizada')}
                    disabled={isSubmitting}
                    className="w-4 h-4 text-yellow-500 focus:ring-yellow-400 border-gray-300"
                  />
                  <span className="text-gray-700">Fita Personalizada</span>
                </label>
              </div>

              {ribbonType === 'simples' && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Cor da Fita</label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 outline-none bg-white"
                    value={ribbonColor}
                    onChange={(e) => setRibbonColor(e.target.value)}
                    disabled={isSubmitting}
                  >
                    <option value="" disabled>Selecione uma cor</option>
                    <option value="Azul Real">Azul Real</option>
                    <option value="Azul Marinho">Azul Marinho</option>
                    <option value="Vermelho">Vermelho</option>
                    <option value="Verde Bandeira">Verde Bandeira</option>
                    <option value="Amarelo Ouro">Amarelo Ouro</option>
                    <option value="Preto">Preto</option>
                    <option value="Branco">Branco</option>
                    <option value="Outra">Outra</option>
                  </select>
                </div>
              )}
            </div>

            {/* Image Upload (JPG/PNG) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Imagem Modelo (JPG)</label>
              <div 
                className={`border-2 border-dashed rounded-lg p-3 flex flex-col items-center justify-center cursor-pointer transition-colors ${selectedImage ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-yellow-400 hover:bg-yellow-50'} ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => !isSubmitting && imageInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  accept="image/jpeg, image/png, image/jpg"
                  className="hidden" 
                  ref={imageInputRef}
                  onChange={handleImageChange}
                  disabled={isSubmitting}
                />
                <ImageIcon className={`${selectedImage ? 'text-green-500' : 'text-gray-400'} mb-1`} size={24} />
                <p className="text-sm text-gray-500 font-medium truncate w-full text-center">
                  {selectedImage ? selectedImage.name : "Carregar imagem (JPG/PNG)"}
                </p>
              </div>
            </div>

            {/* PDF Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Anexo Documento (PDF)</label>
              <div 
                className={`border-2 border-dashed rounded-lg p-3 flex flex-col items-center justify-center cursor-pointer transition-colors ${selectedPdf ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-yellow-400 hover:bg-yellow-50'} ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => !isSubmitting && pdfInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  accept=".pdf"
                  className="hidden" 
                  ref={pdfInputRef}
                  onChange={handlePdfChange}
                  disabled={isSubmitting}
                />
                <Upload className={`${selectedPdf ? 'text-blue-500' : 'text-gray-400'} mb-1`} size={24} />
                <p className="text-sm text-gray-500 font-medium truncate w-full text-center">
                  {selectedPdf ? selectedPdf.name : "Carregar PDF"}
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold py-3 px-4 rounded-lg shadow-md transition-all transform active:scale-95 flex justify-center items-center gap-2 mt-4 ${isSubmitting ? 'opacity-70 cursor-wait' : ''}`}
            >
              {isSubmitting ? (
                <>Salvando...</>
              ) : (
                <>
                  <Plus size={20} />
                  Criar Pedido
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OrderForm;