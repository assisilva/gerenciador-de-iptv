
/**
 * Formata um número de telefone para o padrão internacional do WhatsApp.
 * Remove todos os caracteres não numéricos e adiciona o código do Brasil (55).
 * @param phone - O número de telefone a ser formatado.
 * @returns O número formatado (ex: 5511987654321).
 */
export const formatPhoneNumberForWhatsApp = (phone: string): string => {
  const digitsOnly = phone.replace(/\D/g, '');
  
  // Se o número já incluir o DDI 55, não adiciona novamente.
  if (digitsOnly.startsWith('55') && digitsOnly.length >= 12) {
    return digitsOnly;
  }
  
  return `55${digitsOnly}`;
};
