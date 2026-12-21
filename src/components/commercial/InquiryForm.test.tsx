import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InquiryForm } from './InquiryForm';
describe('commercial form',()=>{
 it('keeps contact values across steps and does not send before capture is enabled',()=>{
  render(<InquiryForm interest={{programId:null,format:null,revision:0}} programs={[]} />);
  fireEvent.change(screen.getByLabelText('Nome completo'),{target:{value:'Contato de teste'}});
  fireEvent.change(screen.getByLabelText('E-mail para retorno'),{target:{value:'contact@example.test'}});
  fireEvent.submit(screen.getByRole('form',{name:'Dados'}));
  fireEvent.change(screen.getByLabelText('Empresa ou marca'),{target:{value:'Empresa teste'}});
  fireEvent.change(screen.getByLabelText('Cidade de interesse'),{target:{value:'Volta Redonda'}});
  fireEvent.submit(screen.getByRole('form',{name:'Dados'}));
  expect(screen.getByText('Contato de teste')).toBeInTheDocument();
  expect(screen.getByRole('checkbox')).not.toBeChecked();
  expect(screen.getByRole('button',{name:'Pedir proposta'})).toBeDisabled();
  fireEvent.click(screen.getByRole('button',{name:'Voltar'}));
  fireEvent.click(screen.getByRole('button',{name:'Voltar'}));
  expect(screen.getByLabelText('Nome completo')).toHaveValue('Contato de teste');
 });
});
