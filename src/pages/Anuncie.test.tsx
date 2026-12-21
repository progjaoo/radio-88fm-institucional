import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Anuncie from './Anuncie';
import { ADVERTISING_CONTACT, MEDIA_KIT } from '@/config/advertising';
import { Analytics } from '@/services/analytics/analytics';
vi.mock('@/services/analytics/analytics',()=>({Analytics:{track:vi.fn()}}));
describe('single-page commercial landing',()=>{
 it('renders one heading without unverified audience claims',()=>{render(<Anuncie/>);expect(screen.getAllByRole('heading',{level:1})).toHaveLength(1);expect(screen.getByRole('heading',{level:1})).toHaveTextContent('Sua marca no rádio,no estúdio e no digital.');expect(screen.queryByText(/34,[46]%|76 milhões|20 mil|33 mil/)).not.toBeInTheDocument();});
 it('offers the real PDF without registration',()=>{const{container}=render(<Anuncie/>);const link=screen.getByRole('link',{name:/baixar mídia kit/i});expect(link).toHaveAttribute('href',MEDIA_KIT.path);expect(link).toHaveAttribute('download',MEDIA_KIT.filename);const file=fs.readFileSync(path.resolve('public',MEDIA_KIT.path.slice(1)));expect(file.subarray(0,5).toString()).toBe('%PDF-');expect(container.querySelector('iframe')).toBeNull();expect(screen.getByRole('form',{name:'Dados'})).toBeInTheDocument();});
 it('preserves direct contact and sends no PII to analytics',()=>{render(<Anuncie/>);const contact=screen.getByRole('link',{name:/WhatsApp/});expect(contact).toHaveAttribute('href',ADVERTISING_CONTACT.whatsappUrl);expect(contact).toHaveAttribute('rel','noopener noreferrer');fireEvent.click(contact);expect(Analytics.track).toHaveBeenCalledWith('whatsapp_click',{location:'anuncie_contact',current_page:'/anuncie'});expect(screen.getAllByRole('link',{name:ADVERTISING_CONTACT.email})[0]).toHaveAttribute('href',`mailto:${ADVERTISING_CONTACT.email}`);});
 it('keeps program and format interest on the same page with honest fallback',()=>{render(<Anuncie/>);expect(screen.getByRole('tab',{name:'TVs do estúdio'})).toBeInTheDocument();expect(screen.getByText(/programação está indisponível/)).toBeInTheDocument();expect(screen.getByRole('link',{name:'Pedir proposta'})).toHaveAttribute('href','#proposta');expect(screen.getByText(/Horários editoriais não representam/)).toBeInTheDocument();});
 it('reserves image dimensions and keeps local public assets',()=>{render(<Anuncie/>);for(const image of screen.getAllByRole('img')){expect(image).toHaveAttribute('alt');expect(image).toHaveAttribute('width');expect(image).toHaveAttribute('height');expect(image.getAttribute('src')).not.toMatch(/^file:/);}});
});
