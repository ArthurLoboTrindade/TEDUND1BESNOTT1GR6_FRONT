   import { CrudConfig } from '../../../shared/crud/campo-config.model';
   import { TipoManejo } from './tipo-manejo.model';

   export const TIPO_MANEJO_CONFIG: CrudConfig<TipoManejo> = {
     titulo: 'Tipos de Manejo',
     endpoint: '/api/tipos-manejo', // caminho do SecurityConfig (PR #8 do back)
     colunas: [
       { campo: 'nome', label: 'Nome' },
       { campo: 'descricao', label: 'Descrição' },
       { campo: 'status', label: 'Status', tipo: 'status' },
     ],
     campos: [
       { nome: 'nome', label: 'Nome', tipo: 'texto', obrigatorio: true, maxLength: 100 },
       { nome: 'descricao', label: 'Descrição', tipo: 'texto', maxLength: 500 },
     ],
     filtros: [
       { campo: 'nome', label: 'Nome' },
       { campo: 'status', label: 'Status', tipo: 'status' },
     ],
   };