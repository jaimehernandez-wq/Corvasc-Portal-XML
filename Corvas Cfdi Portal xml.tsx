import React, { useState, useEffect } from 'react';
import { Upload, FileText, Download, Filter, Users, CheckCircle, Clock, AlertCircle, BarChart3, Mail, Lock, LogOut, Home, Package, FileBarChart, Eye, X, Printer, FileDown, UserPlus, Edit, Trash2, Save, TrendingUp, Building2, Calendar } from 'lucide-react';

const parseXMLFile = (xmlString: string) => {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
  
  const getAttr = (node: Element | null, attr: string) => node ? node.getAttribute(attr) : '';

  const comp = xmlDoc.getElementsByTagName('cfdi:Comprobante')[0];
  const emisor = xmlDoc.getElementsByTagName('cfdi:Emisor')[0];
  const receptor = xmlDoc.getElementsByTagName('cfdi:Receptor')[0];
  const conceptos = xmlDoc.getElementsByTagName('cfdi:Concepto');
  const uuid = xmlDoc.getElementsByTagName('tfd:TimbreFiscalDigital')[0]?.getAttribute('UUID') || '';
  
  const conceptosArr = [];
  for (let i = 0; i < conceptos.length; i++) {
    conceptosArr.push({
      cantidad: parseFloat(getAttr(conceptos[i], 'Cantidad')) || 0,
      unidad: getAttr(conceptos[i], 'Unidad') || getAttr(conceptos[i], 'ClaveUnidad'),
      claveUnidad: getAttr(conceptos[i], 'ClaveUnidad'),
      descripcion: getAttr(conceptos[i], 'Descripcion'),
      valorUnitario: parseFloat(getAttr(conceptos[i], 'ValorUnitario')) || 0,
      importe: parseFloat(getAttr(conceptos[i], 'Importe')) || 0,
      descuento: parseFloat(getAttr(conceptos[i], 'Descuento')) || 0,
      noIdentificacion: getAttr(conceptos[i], 'NoIdentificacion'),
      claveProdServ: getAttr(conceptos[i], 'ClaveProdServ'),
      objetoImp: getAttr(conceptos[i], 'ObjetoImp')
    });
  }

  return {
    uuid: uuid,
    folio: getAttr(comp, 'Folio') || 'S/F',
    serie: getAttr(comp, 'Serie') || '',
    fecha: getAttr(comp, 'Fecha'),
    total: parseFloat(getAttr(comp, 'Total')) || 0,
    subTotal: parseFloat(getAttr(comp, 'SubTotal')) || 0,
    descuento: parseFloat(getAttr(comp, 'Descuento')) || 0,
    moneda: getAttr(comp, 'Moneda') || 'MXN',
    tipoCambio: getAttr(comp, 'TipoCambio'),
    tipoDeComprobante: getAttr(comp, 'TipoDeComprobante'),
    metodoPago: getAttr(comp, 'MetodoPago'),
    formaPago: getAttr(comp, 'FormaPago'),
    emisor: {
      rfc: getAttr(emisor, 'Rfc'),
      nombre: getAttr(emisor, 'Nombre'),
      regimenFiscal: getAttr(emisor, 'RegimenFiscal')
    },
    receptor: {
      rfc: getAttr(receptor, 'Rfc'),
      nombre: getAttr(receptor, 'Nombre'),
      usoCFDI: getAttr(receptor, 'UsoCFDI'),
      regimenFiscalReceptor: getAttr(receptor, 'RegimenFiscalReceptor')
    },
    conceptos: conceptosArr
  };
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

// Función para obtener el número de semana del año
const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};

// Función para obtener el rango de fechas de una semana específica
const getWeekDateRange = (year: number, week: number): { start: Date; end: Date } => {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const ISOweekStart = simple;
  if (dow <= 4) {
    ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  } else {
    ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
  }
  const ISOweekEnd = new Date(ISOweekStart);
  ISOweekEnd.setDate(ISOweekStart.getDate() + 6);
  return { start: ISOweekStart, end: ISOweekEnd };
};

const LoginScreen = ({ onLogin }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    const emailCheck = email.toLowerCase().trim();
    const passCheck = password.trim();
    
    if ((emailCheck === 'admin' || emailCheck === 'admin@cfdi.com') && passCheck === 'admin123') {
      onLogin({ email: 'admin@cfdi.com', role: 'admin', nombre: 'Administrador' });
      return;
    }
    
    if (emailCheck && passCheck) {
      onLogin({ email: emailCheck, role: 'proveedor', nombre: emailCheck.split('@')[0] });
      return;
    }
    
    alert('Por favor ingresa usuario y contraseña');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <FileText className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800">Portal CFDI</h1>
          <p className="text-gray-600 mt-2">Sistema de Gestión de Proveedores</p>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="w-4 h-4 inline mr-2" />
              Correo Electrónico
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="admin"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Lock className="w-4 h-4 inline mr-2" />
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Iniciar Sesión
          </button>
        </div>
        <div className="mt-6 pt-6 border-t border-gray-200 text-xs text-gray-500 text-center">
          <p className="font-semibold mb-1">Usuario demo:</p>
          <p>Usuario: <span className="font-mono bg-gray-100 px-2 py-1 rounded">admin</span></p>
          <p>Contraseña: <span className="font-mono bg-gray-100 px-2 py-1 rounded">admin123</span></p>
        </div>
      </div>
    </div>
  );
};

const ResumenPorEmisor = ({ cfdis }: any) => {
  const [filtroTipo, setFiltroTipo] = useState<'mes' | 'semana'>('mes');
  const [mesSeleccionado, setMesSeleccionado] = useState('');
  const [anioSeleccionado, setAnioSeleccionado] = useState('');
  const [semanaSeleccionada, setSemanaSeleccionada] = useState('');
  const [showFilters, setShowFilters] = useState(true);

  // Obtener años disponibles de los CFDIs
  const aniosDisponibles = [...new Set(cfdis.map((c: any) => new Date(c.fecha).getFullYear()))].sort((a, b) => b - a);
  
  // Inicializar con el año actual o el más reciente
  useEffect(() => {
    if (aniosDisponibles.length > 0 && !anioSeleccionado) {
      const anioActual = new Date().getFullYear();
      setAnioSeleccionado(aniosDisponibles.includes(anioActual) ? anioActual.toString() : aniosDisponibles[0].toString());
    }
    if (!mesSeleccionado) {
      setMesSeleccionado((new Date().getMonth() + 1).toString());
    }
    if (!semanaSeleccionada) {
      setSemanaSeleccionada(getWeekNumber(new Date()).toString());
    }
  }, [aniosDisponibles]);

  // Filtrar CFDIs según el período seleccionado
  const cfdisFiltrados = cfdis.filter((cfdi: any) => {
    const fechaCfdi = new Date(cfdi.fecha);
    const anioCfdi = fechaCfdi.getFullYear();
    
    if (!anioSeleccionado) return true;
    
    if (filtroTipo === 'mes') {
      const mesCfdi = fechaCfdi.getMonth() + 1;
      return anioCfdi === parseInt(anioSeleccionado) && 
             (!mesSeleccionado || mesCfdi === parseInt(mesSeleccionado));
    } else {
      // Filtro por semana
      const semanaCfdi = getWeekNumber(fechaCfdi);
      return anioCfdi === parseInt(anioSeleccionado) && 
             (!semanaSeleccionada || semanaCfdi === parseInt(semanaSeleccionada));
    }
  });

  // Agrupar por emisor
  const resumenEmisores = cfdisFiltrados.reduce((acc: any, cfdi: any) => {
    const rfcEmisor = cfdi.emisor.rfc;
    if (!acc[rfcEmisor]) {
      acc[rfcEmisor] = {
        rfc: rfcEmisor,
        nombre: cfdi.emisor.nombre,
        totalFolios: 0,
        totalImporte: 0
      };
    }
    acc[rfcEmisor].totalFolios += 1;
    acc[rfcEmisor].totalImporte += cfdi.total;
    return acc;
  }, {});

  const emisoresArray = Object.values(resumenEmisores).sort((a: any, b: any) => b.totalImporte - a.totalImporte);

  const meses = [
    { value: '1', label: 'Enero' },
    { value: '2', label: 'Febrero' },
    { value: '3', label: 'Marzo' },
    { value: '4', label: 'Abril' },
    { value: '5', label: 'Mayo' },
    { value: '6', label: 'Junio' },
    { value: '7', label: 'Julio' },
    { value: '8', label: 'Agosto' },
    { value: '9', label: 'Septiembre' },
    { value: '10', label: 'Octubre' },
    { value: '11', label: 'Noviembre' },
    { value: '12', label: 'Diciembre' }
  ];

  // Generar array de semanas (1-52)
  const semanas = Array.from({ length: 52 }, (_, i) => i + 1);

  const exportToCSV = () => {
    const headers = ['RFC Emisor', 'Nombre Emisor', 'Total Folios', 'Total Importe'];
    const rows = emisoresArray.map((emisor: any) => [
      emisor.rfc,
      `"${emisor.nombre}"`,
      emisor.totalFolios,
      emisor.totalImporte
    ]);
    const csvContent = [headers.join(','), ...rows.map((row: any) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const periodo = filtroTipo === 'mes' 
      ? `${meses.find(m => m.value === mesSeleccionado)?.label}_${anioSeleccionado}`
      : `Semana${semanaSeleccionada}_${anioSeleccionado}`;
    a.download = `resumen_emisores_${periodo}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const generatePDF = () => {
    const periodoTexto = filtroTipo === 'mes' 
      ? `${meses.find(m => m.value === mesSeleccionado)?.label} ${anioSeleccionado}`
      : `Semana ${semanaSeleccionada} del ${anioSeleccionado}`;

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Resumen por Emisor</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #2563eb; text-align: center; }
          .periodo { text-align: center; color: #666; font-size: 1.1em; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background-color: #2563eb; color: white; }
          tr:nth-child(even) { background-color: #f9fafb; }
          .text-right { text-align: right; }
          .total-row { background-color: #dbeafe !important; font-weight: bold; }
          .date { text-align: right; color: #666; margin-top: 20px; }
        </style>
      </head>
      <body>
        <h1>Resumen por Emisor</h1>
        <div class="periodo">Período: ${periodoTexto}</div>
        <p class="date">Fecha de generación: ${new Date().toLocaleDateString('es-MX', { 
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        })}</p>
        <table>
          <thead>
            <tr>
              <th>RFC Emisor</th>
              <th>Nombre Emisor</th>
              <th class="text-right">Total Folios</th>
              <th class="text-right">Total Importe</th>
            </tr>
          </thead>
          <tbody>
            ${emisoresArray.map((emisor: any) => `
              <tr>
                <td>${emisor.rfc}</td>
                <td>${emisor.nombre}</td>
                <td class="text-right">${emisor.totalFolios}</td>
                <td class="text-right">$${formatCurrency(emisor.totalImporte)}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td colspan="2">TOTALES</td>
              <td class="text-right">${emisoresArray.reduce((sum: number, e: any) => sum + e.totalFolios, 0)}</td>
              <td class="text-right">$${formatCurrency(emisoresArray.reduce((sum: number, e: any) => sum + e.totalImporte, 0))}</td>
            </tr>
          </tbody>
        </table>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '', 'height=600,width=800');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Building2 className="w-5 h-5" />
          Resumen por Emisor ({emisoresArray.length})
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm"
          >
            <Calendar className="w-4 h-4" />
            {showFilters ? 'Ocultar' : 'Mostrar'} Filtros
          </button>
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button
            onClick={generatePDF}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2 text-sm"
          >
            <FileDown className="w-4 h-4" />
            PDF
          </button>
          <button
            onClick={generatePDF}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center gap-2 text-sm"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Período
              </label>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value as 'mes' | 'semana')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="mes">Por Mes</option>
                <option value="semana">Por Semana</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Año
              </label>
              <select
                value={anioSeleccionado}
                onChange={(e) => setAnioSeleccionado(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="">Todos los años</option>
                {aniosDisponibles.map((anio) => (
                  <option key={anio} value={anio}>{anio}</option>
                ))}
              </select>
            </div>

            {filtroTipo === 'mes' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mes
                </label>
                <select
                  value={mesSeleccionado}
                  onChange={(e) => setMesSeleccionado(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">Todos los meses</option>
                  {meses.map((mes) => (
                    <option key={mes.value} value={mes.value}>{mes.label}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Semana
                </label>
                <select
                  value={semanaSeleccionada}
                  onChange={(e) => setSemanaSeleccionada(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">Todas las semanas</option>
                  {semanas.map((sem) => (
                    <option key={sem} value={sem}>Semana {sem}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-end">
              <button
                onClick={() => {
                  setMesSeleccionado('');
                  setSemanaSeleccionada('');
                  setAnioSeleccionado(aniosDisponibles[0]?.toString() || '');
                }}
                className="w-full px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
              >
                Limpiar Filtros
              </button>
            </div>
          </div>

          {anioSeleccionado && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Período seleccionado:</strong>{' '}
                {filtroTipo === 'mes' 
                  ? `${mesSeleccionado ? meses.find(m => m.value === mesSeleccionado)?.label : 'Todos los meses'} de ${anioSeleccionado}`
                  : `${semanaSeleccionada ? `Semana ${semanaSeleccionada}` : 'Todas las semanas'} de ${anioSeleccionado}`
                }
                {' - '}
                <strong>{cfdisFiltrados.length}</strong> CFDIs encontrados
              </p>
            </div>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b-2 border-gray-200">
              <th className="text-left py-3 px-3 font-semibold text-gray-700">RFC Emisor</th>
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Nombre Emisor</th>
              <th className="text-right py-3 px-3 font-semibold text-gray-700">Total Folios</th>
              <th className="text-right py-3 px-3 font-semibold text-gray-700">Total Importe</th>
            </tr>
          </thead>
          <tbody>
            {emisoresArray.length > 0 ? (
              <>
                {emisoresArray.map((emisor: any, idx: number) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-3 font-mono text-xs">{emisor.rfc}</td>
                    <td className="py-3 px-3 font-semibold">{emisor.nombre}</td>
                    <td className="py-3 px-3 text-right">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold">
                        {emisor.totalFolios}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-green-600">
                      ${formatCurrency(emisor.totalImporte)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-blue-50 border-t-2 border-blue-200">
                  <td colSpan={2} className="py-3 px-3 font-bold text-gray-800">
                    TOTALES
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="px-3 py-1 bg-blue-600 text-white rounded-full font-bold">
                      {emisoresArray.reduce((sum: number, e: any) => sum + e.totalFolios, 0)}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-blue-600 text-lg">
                    ${formatCurrency(emisoresArray.reduce((sum: number, e: any) => sum + e.totalImporte, 0))}
                  </td>
                </tr>
              </>
            ) : (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-500">
                  No hay datos disponibles para el período seleccionado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Dashboard = ({ cfdis, user }: any) => {
  const total = cfdis.length;
  const cargados = cfdis.filter((c: any) => c.estatus === 'cargado').length;
  const procesando = cfdis.filter((c: any) => c.estatus === 'procesando').length;
  const pagados = cfdis.filter((c: any) => c.estatus === 'pagado').length;
  const montoTotal = cfdis.reduce((sum: number, c: any) => sum + c.total, 0);
  const montoPendiente = cfdis.filter((c: any) => c.estatus !== 'pagado').reduce((sum: number, c: any) => sum + c.total, 0);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <BarChart3 className="w-7 h-7" />
        Dashboard - {user.role === 'admin' ? 'Administrador' : 'Proveedor'}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total CFDIs</p>
              <p className="text-3xl font-bold text-gray-800">{total}</p>
            </div>
            <FileText className="w-12 h-12 text-blue-500 opacity-20" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Cargados</p>
              <p className="text-3xl font-bold text-gray-800">{cargados}</p>
            </div>
            <AlertCircle className="w-12 h-12 text-yellow-500 opacity-20" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Procesando</p>
              <p className="text-3xl font-bold text-gray-800">{procesando}</p>
            </div>
            <Clock className="w-12 h-12 text-orange-500 opacity-20" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pagados</p>
              <p className="text-3xl font-bold text-gray-800">{pagados}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500 opacity-20" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Montos Totales</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Monto Total:</span>
              <span className="text-xl font-bold text-blue-600">${formatCurrency(montoTotal)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Monto Pendiente:</span>
              <span className="text-xl font-bold text-orange-600">${formatCurrency(montoPendiente)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Monto Pagado:</span>
              <span className="text-xl font-bold text-green-600">${formatCurrency(montoTotal - montoPendiente)}</span>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribución por Estatus</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-yellow-500 h-3 rounded-full" style={{width: `${(cargados/total*100) || 0}%`}}></div>
              </div>
              <span className="text-sm text-gray-600 whitespace-nowrap">{((cargados/total*100) || 0).toFixed(1)}%</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-orange-500 h-3 rounded-full" style={{width: `${(procesando/total*100) || 0}%`}}></div>
              </div>
              <span className="text-sm text-gray-600 whitespace-nowrap">{((procesando/total*100) || 0).toFixed(1)}%</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-green-500 h-3 rounded-full" style={{width: `${(pagados/total*100) || 0}%`}}></div>
              </div>
              <span className="text-sm text-gray-600 whitespace-nowrap">{((pagados/total*100) || 0).toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* NUEVO: Resumen por Emisor - Solo para Administradores */}
      {user.role === 'admin' && (
        <div className="mt-6">
          <ResumenPorEmisor cfdis={cfdis} />
        </div>
      )}
    </div>
  );
};

const FileUploader = ({ onUpload, user }: any) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState('');
  const [totalFiles, setTotalFiles] = useState(0);
  const [processedFiles, setProcessedFiles] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = async (e: any) => {
    const files = Array.from(e.target.files) as File[];
    
    if (files.length === 0) {
      return;
    }
    
    // Validar que todos sean archivos XML
    const xmlFiles = files.filter(file => file.name.toLowerCase().endsWith('.xml'));
    if (xmlFiles.length === 0) {
      alert('Por favor selecciona archivos XML válidos');
      e.target.value = '';
      return;
    }
    
    if (xmlFiles.length !== files.length) {
      alert(`Se detectaron ${files.length - xmlFiles.length} archivos no XML que serán omitidos`);
    }
    
    setUploading(true);
    setTotalFiles(xmlFiles.length);
    setProcessedFiles(0);
    setProgress(0);
    
    let exitosos = 0;
    let errores = 0;
    const erroresDetalle: string[] = [];
    
    for (let i = 0; i < xmlFiles.length; i++) {
      const file = xmlFiles[i];
      setCurrentFile(file.name);
      
      try {
        const text = await file.text();
        const cfdiData = parseXMLFile(text);
        (cfdiData as any).archivo = file.name;
        (cfdiData as any).fechaCarga = new Date().toISOString();
        (cfdiData as any).usuario = user.email;
        (cfdiData as any).usuarioNombre = user.nombre;
        (cfdiData as any).estatus = 'cargado';
        
        await onUpload(cfdiData);
        exitosos++;
        
        // Actualizar progreso DESPUÉS de procesar cada archivo
        const archivoProcesado = i + 1;
        setProcessedFiles(archivoProcesado);
        setProgress((archivoProcesado / xmlFiles.length) * 100);
        
        // Pequeño delay para que el usuario vea el progreso
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (err: any) {
        console.error('Error:', err);
        errores++;
        erroresDetalle.push(`${file.name}: ${err.message || 'Error desconocido'}`);
        
        // Continuar con el siguiente archivo aunque haya error
        const archivoProcesado = i + 1;
        setProcessedFiles(archivoProcesado);
        setProgress((archivoProcesado / xmlFiles.length) * 100);
      }
    }
    
    // Asegurar que llegue a 100% al final
    setProgress(100);
    
    setTimeout(() => {
      setUploading(false);
      setProgress(0);
      setCurrentFile('');
      setTotalFiles(0);
      setProcessedFiles(0);
      
      // Mensaje de resultado
      let mensaje = `Procesamiento completado:\n`;
      mensaje += `✅ Exitosos: ${exitosos}\n`;
      if (errores > 0) {
        mensaje += `❌ Con errores: ${errores}\n\n`;
        mensaje += 'Detalles de errores:\n';
        mensaje += erroresDetalle.slice(0, 5).join('\n');
        if (erroresDetalle.length > 5) {
          mensaje += `\n... y ${erroresDetalle.length - 5} error(es) más`;
        }
      }
      alert(mensaje);
    }, 800);
    
    e.target.value = '';
  };

  const handleDragOver = (e: any) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: any) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: any) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files).filter((file: any) => 
      file.name.toLowerCase().endsWith('.xml')
    ) as File[];
    
    if (droppedFiles.length === 0) {
      alert('Por favor arrastra solo archivos XML');
      return;
    }
    
    setUploading(true);
    setTotalFiles(droppedFiles.length);
    setProcessedFiles(0);
    setProgress(0);
    
    let exitosos = 0;
    let errores = 0;
    const erroresDetalle: string[] = [];
    
    for (let i = 0; i < droppedFiles.length; i++) {
      const file = droppedFiles[i];
      setCurrentFile(file.name);
      
      try {
        const text = await file.text();
        const cfdiData = parseXMLFile(text);
        (cfdiData as any).archivo = file.name;
        (cfdiData as any).fechaCarga = new Date().toISOString();
        (cfdiData as any).usuario = user.email;
        (cfdiData as any).usuarioNombre = user.nombre;
        (cfdiData as any).estatus = 'cargado';
        
        await onUpload(cfdiData);
        exitosos++;
        
        const archivoProcesado = i + 1;
        setProcessedFiles(archivoProcesado);
        setProgress((archivoProcesado / droppedFiles.length) * 100);
        
        // Pequeño delay para que el usuario vea el progreso
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (err: any) {
        console.error('Error:', err);
        errores++;
        erroresDetalle.push(`${file.name}: ${err.message || 'Error desconocido'}`);
        
        // Continuar con el siguiente archivo aunque haya error
        const archivoProcesado = i + 1;
        setProcessedFiles(archivoProcesado);
        setProgress((archivoProcesado / droppedFiles.length) * 100);
      }
    }
    
    setProgress(100);
    
    setTimeout(() => {
      setUploading(false);
      setProgress(0);
      setCurrentFile('');
      setTotalFiles(0);
      setProcessedFiles(0);
      
      // Mensaje de resultado
      let mensaje = `Procesamiento completado:\n`;
      mensaje += `✅ Exitosos: ${exitosos}\n`;
      if (errores > 0) {
        mensaje += `❌ Con errores: ${errores}\n\n`;
        mensaje += 'Detalles de errores:\n';
        mensaje += erroresDetalle.slice(0, 5).join('\n');
        if (erroresDetalle.length > 5) {
          mensaje += `\n... y ${erroresDetalle.length - 5} error(es) más`;
        }
      }
      alert(mensaje);
    }, 800);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Upload className="w-5 h-5" />
        Carga Múltiple de XML
      </h3>
      
      <div 
        className={`border-2 border-dashed rounded-lg p-8 text-center transition ${
          isDragging 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-blue-500'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".xml"
          multiple
          onChange={handleFileUpload}
          className="hidden"
          id="file-upload"
          disabled={uploading}
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-blue-600' : 'text-gray-400'}`} />
          <p className={`mb-2 ${isDragging ? 'text-blue-600 font-semibold' : 'text-gray-600'}`}>
            {uploading 
              ? 'Procesando archivos...' 
              : isDragging 
                ? '¡Suelta los archivos aquí!' 
                : 'Haz clic o arrastra archivos XML aquí'}
          </p>
          <p className="text-sm text-gray-500">
            {isDragging ? 'Archivos XML' : 'Múltiples archivos permitidos'}
          </p>
        </label>
      </div>

      {uploading && (
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Procesando: {currentFile}</span>
            <span>{processedFiles} / {totalFiles}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div 
              className="bg-blue-600 h-4 rounded-full transition-all duration-300 flex items-center justify-center"
              style={{width: `${progress}%`}}
            >
              <span className="text-xs text-white font-semibold">{progress.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const RegistrosCompletos = ({ cfdis, onUpdateEstatus, user, onViewDetails }: any) => {
  const [filtros, setFiltros] = useState({
    busqueda: '',
    estatus: 'todos',
    usuario: 'todos'
  });
  const [showFilters, setShowFilters] = useState(false);

  const usuariosUnicos = [...new Set(cfdis.map((c: any) => c.usuarioNombre || c.usuario))];

  const cfdisFiltrados = cfdis.filter((cfdi: any) => {
    const matchBusqueda = !filtros.busqueda || 
      cfdi.uuid.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      cfdi.emisor.nombre.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      cfdi.folio.toLowerCase().includes(filtros.busqueda.toLowerCase());
    const matchEstatus = filtros.estatus === 'todos' || cfdi.estatus === filtros.estatus;
    const matchUsuario = filtros.usuario === 'todos' || (cfdi.usuarioNombre || cfdi.usuario) === filtros.usuario;
    return matchBusqueda && matchEstatus && matchUsuario;
  });

  const exportToCSV = () => {
    const headers = ['UUID', 'Folio', 'Serie', 'Fecha', 'Emisor RFC', 'Emisor Nombre', 'Total', 'Estatus', 'Usuario'];
    const rows = cfdisFiltrados.map((cfdi: any) => [
      cfdi.uuid,
      cfdi.folio,
      cfdi.serie,
      cfdi.fecha,
      cfdi.emisor.rfc,
      cfdi.emisor.nombre,
      cfdi.total,
      cfdi.estatus,
      cfdi.usuarioNombre || cfdi.usuario
    ]);
    const csvContent = [headers.join(','), ...rows.map((row: any) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cfdis_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const generatePDF = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reporte de CFDIs</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #2563eb; text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 11px; }
          th { background-color: #2563eb; color: white; }
          tr:nth-child(even) { background-color: #f9fafb; }
          .header { text-align: center; margin-bottom: 20px; }
          .date { text-align: right; color: #666; }
        </style>
      </head>
      <body>
        <div className="header">
          <h1>Reporte de CFDIs</h1>
          <p className="date">Fecha: ${new Date().toLocaleDateString('es-MX')}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Folio</th>
              <th>Serie</th>
              <th>Fecha</th>
              <th>Emisor</th>
              <th>RFC</th>
              <th>Total</th>
              <th>Estatus</th>
              <th>Usuario</th>
            </tr>
          </thead>
          <tbody>
            ${cfdisFiltrados.map((cfdi: any) => `
              <tr>
                <td>${cfdi.folio}</td>
                <td>${cfdi.serie}</td>
                <td>${new Date(cfdi.fecha).toLocaleDateString('es-MX')}</td>
                <td>${cfdi.emisor.nombre}</td>
                <td>${cfdi.emisor.rfc}</td>
                <td>$${formatCurrency(cfdi.total)}</td>
                <td>${cfdi.estatus}</td>
                <td>${cfdi.usuarioNombre || cfdi.usuario}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '', 'height=600,width=800');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  };

  const handlePrint = () => {
    generatePDF();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <FileBarChart className="w-5 h-5" />
          Registros Completos ({cfdisFiltrados.length})
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm"
          >
            <Filter className="w-4 h-4" />
            Filtros
          </button>
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2 text-sm"
          >
            <FileDown className="w-4 h-4" />
            PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center gap-2 text-sm"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
        </div>
      </div>
      
      {showFilters && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            value={filtros.busqueda}
            onChange={(e) => setFiltros({...filtros, busqueda: e.target.value})}
            placeholder="Buscar..."
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
          <select
            value={filtros.estatus}
            onChange={(e) => setFiltros({...filtros, estatus: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="todos">Todos los estatus</option>
            <option value="cargado">Cargado</option>
            <option value="procesando">Procesando</option>
            <option value="pagado">Pagado</option>
          </select>
          <select
            value={filtros.usuario}
            onChange={(e) => setFiltros({...filtros, usuario: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="todos">Todos los usuarios</option>
            {usuariosUnicos.map((usuario: any, idx: number) => (
              <option key={idx} value={usuario}>{usuario}</option>
            ))}
          </select>
          <button
            onClick={() => setFiltros({busqueda: '', estatus: 'todos', usuario: 'todos'})}
            className="px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
          >
            Limpiar
          </button>
        </div>
      )}
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b-2 border-gray-200">
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Folio</th>
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Serie</th>
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Fecha</th>
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Emisor</th>
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Usuario</th>
              <th className="text-right py-3 px-3 font-semibold text-gray-700">Total</th>
              <th className="text-center py-3 px-3 font-semibold text-gray-700">Estatus</th>
              <th className="text-center py-3 px-3 font-semibold text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cfdisFiltrados.map((cfdi: any, idx: number) => (
              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-3 font-semibold">{cfdi.folio}</td>
                <td className="py-3 px-3">{cfdi.serie}</td>
                <td className="py-3 px-3">{new Date(cfdi.fecha).toLocaleDateString('es-MX')}</td>
                <td className="py-3 px-3">{cfdi.emisor.nombre}</td>
                <td className="py-3 px-3">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                    {cfdi.usuarioNombre || cfdi.usuario}
                  </span>
                </td>
                <td className="py-3 px-3 text-right font-semibold text-blue-600">
                  ${formatCurrency(cfdi.total)}
                </td>
                <td className="py-3 px-3 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    cfdi.estatus === 'cargado' ? 'bg-yellow-100 text-yellow-800' :
                    cfdi.estatus === 'procesando' ? 'bg-orange-100 text-orange-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {cfdi.estatus}
                  </span>
                </td>
                <td className="py-3 px-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onViewDetails(cfdi)}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      title="Ver detalle"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {user.role === 'admin' && (
                      <select
                        value={cfdi.estatus}
                        onChange={(e) => onUpdateEstatus(cfdi.uuid, e.target.value)}
                        className="text-xs border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="cargado">Cargado</option>
                        <option value="procesando">Procesando</option>
                        <option value="pagado">Pagado</option>
                      </select>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const DetalleProductos = ({ cfdis }: any) => {
  const [filtros, setFiltros] = useState({ busqueda: '', folio: 'todos' });
  const [showFilters, setShowFilters] = useState(false);

  const foliosUnicos = [...new Set(cfdis.map((c: any) => c.folio))];

  const todosLosProductos: any[] = [];
  cfdis.forEach((cfdi: any) => {
    cfdi.conceptos.forEach((concepto: any) => {
      todosLosProductos.push({
        folio: cfdi.folio,
        fecha: cfdi.fecha,
        emisor: cfdi.emisor.nombre,
        descripcion: concepto.descripcion,
        cantidad: concepto.cantidad,
        unidad: concepto.unidad,
        claveUnidad: concepto.claveUnidad,
        valorUnitario: concepto.valorUnitario,
        importe: concepto.importe,
        descuento: concepto.descuento || 0,
        noIdentificacion: concepto.noIdentificacion || 'N/A',
        claveProdServ: concepto.claveProdServ || 'N/A',
        objetoImp: concepto.objetoImp || 'N/A',
        estatus: cfdi.estatus
      });
    });
  });

  const productosFiltrados = todosLosProductos.filter((prod: any) => {
    const matchBusqueda = !filtros.busqueda || 
      prod.descripcion.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      prod.noIdentificacion.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      prod.claveProdServ.toLowerCase().includes(filtros.busqueda.toLowerCase());
    const matchFolio = filtros.folio === 'todos' || prod.folio === filtros.folio;
    return matchBusqueda && matchFolio;
  });

  const exportToCSV = () => {
    const headers = ['Folio', 'Fecha', 'Emisor', 'No. Identificación', 'Clave Prod/Serv', 'Descripción', 'Cantidad', 'Unidad', 'Clave Unidad', 'Valor Unitario', 'Descuento', 'Importe', 'Objeto Imp', 'Estatus'];
    const rows = productosFiltrados.map((prod: any) => [
      prod.folio,
      prod.fecha,
      prod.emisor,
      prod.noIdentificacion,
      prod.claveProdServ,
      `"${prod.descripcion}"`,
      prod.cantidad,
      prod.unidad,
      prod.claveUnidad,
      prod.valorUnitario,
      prod.descuento,
      prod.importe,
      prod.objetoImp,
      prod.estatus
    ]);
    const csvContent = [headers.join(','), ...rows.map((row: any) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `productos_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const generatePDF = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reporte de Productos</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #2563eb; text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 6px; text-align: left; font-size: 9px; }
          th { background-color: #2563eb; color: white; }
          tr:nth-child(even) { background-color: #f9fafb; }
          .header { text-align: center; margin-bottom: 20px; }
          .date { text-align: right; color: #666; }
        </style>
      </head>
      <body>
        <div className="header">
          <h1>Reporte de Productos</h1>
          <p className="date">Fecha: ${new Date().toLocaleDateString('es-MX')}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Folio</th>
              <th>No. ID</th>
              <th>Clave</th>
              <th>Descripción</th>
              <th>Cant</th>
              <th>Unidad</th>
              <th>V. Unit</th>
              <th>Desc</th>
              <th>Importe</th>
              <th>Estatus</th>
            </tr>
          </thead>
          <tbody>
            ${productosFiltrados.map((prod: any) => `
              <tr>
                <td>${prod.folio}</td>
                <td>${prod.noIdentificacion}</td>
                <td>${prod.claveProdServ}</td>
                <td>${prod.descripcion.substring(0, 30)}...</td>
                <td>${formatCurrency(prod.cantidad)}</td>
                <td>${prod.claveUnidad}</td>
                <td>$${formatCurrency(prod.valorUnitario)}</td>
                <td>$${formatCurrency(prod.descuento)}</td>
                <td>$${formatCurrency(prod.importe)}</td>
                <td>${prod.estatus}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '', 'height=600,width=800');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  };

  const handlePrint = () => {
    generatePDF();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Package className="w-5 h-5" />
          Detalle de Productos ({productosFiltrados.length})
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm"
          >
            <Filter className="w-4 h-4" />
            Filtros
          </button>
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2 text-sm"
          >
            <FileDown className="w-4 h-4" />
            PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center gap-2 text-sm"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={filtros.busqueda}
            onChange={(e) => setFiltros({...filtros, busqueda: e.target.value})}
            placeholder="Buscar por descripción, No. Identificación o Clave..."
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
          <select
            value={filtros.folio}
            onChange={(e) => setFiltros({...filtros, folio: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="todos">Todos los folios</option>
            {foliosUnicos.map((folio: any, idx: number) => (
              <option key={idx} value={folio}>{folio}</option>
            ))}
          </select>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b-2 border-gray-200">
              <th className="text-left py-3 px-2 font-semibold text-gray-700">Folio</th>
              <th className="text-left py-3 px-2 font-semibold text-gray-700">Fecha</th>
              <th className="text-left py-3 px-2 font-semibold text-gray-700">No. Identificación</th>
              <th className="text-left py-3 px-2 font-semibold text-gray-700">Clave Prod/Serv</th>
              <th className="text-left py-3 px-2 font-semibold text-gray-700">Descripción</th>
              <th className="text-right py-3 px-2 font-semibold text-gray-700">Cantidad</th>
              <th className="text-center py-3 px-2 font-semibold text-gray-700">Unidad</th>
              <th className="text-center py-3 px-2 font-semibold text-gray-700">Clave Unidad</th>
              <th className="text-right py-3 px-2 font-semibold text-gray-700">V. Unitario</th>
              <th className="text-right py-3 px-2 font-semibold text-gray-700">Descuento</th>
              <th className="text-right py-3 px-2 font-semibold text-gray-700">Importe</th>
              <th className="text-center py-3 px-2 font-semibold text-gray-700">Objeto Imp</th>
              <th className="text-center py-3 px-2 font-semibold text-gray-700">Estatus</th>
            </tr>
          </thead>
          <tbody>
            {productosFiltrados.map((prod: any, idx: number) => (
              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-2 font-semibold">{prod.folio}</td>
                <td className="py-3 px-2 text-xs">{new Date(prod.fecha).toLocaleDateString('es-MX')}</td>
                <td className="py-3 px-2 text-xs font-mono">{prod.noIdentificacion}</td>
                <td className="py-3 px-2 text-xs font-mono">{prod.claveProdServ}</td>
                <td className="py-3 px-2 max-w-xs truncate" title={prod.descripcion}>{prod.descripcion}</td>
                <td className="py-3 px-2 text-right">{formatCurrency(prod.cantidad)}</td>
                <td className="py-3 px-2 text-center text-xs">{prod.unidad}</td>
                <td className="py-3 px-2 text-center text-xs font-mono">{prod.claveUnidad}</td>
                <td className="py-3 px-2 text-right">${formatCurrency(prod.valorUnitario)}</td>
                <td className="py-3 px-2 text-right text-red-600">${formatCurrency(prod.descuento)}</td>
                <td className="py-3 px-2 text-right font-semibold text-blue-600">${formatCurrency(prod.importe)}</td>
                <td className="py-3 px-2 text-center text-xs">{prod.objetoImp}</td>
                <td className="py-3 px-2 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    prod.estatus === 'cargado' ? 'bg-yellow-100 text-yellow-800' :
                    prod.estatus === 'procesando' ? 'bg-orange-100 text-orange-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {prod.estatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const GestionUsuarios = ({ usuarios, onAddUser, onUpdateUser, onDeleteUser, currentUser, cfdis }: any) => {
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    email: '',
    nombre: '',
    password: '',
    role: 'proveedor',
    empresa: '',
    proveedorAsignado: ''
  });

  // Obtener lista única de emisores (empresas/proveedores) de los CFDIs
  const emisoresUnicos = [...new Set(cfdis.map((c: any) => ({
    rfc: c.emisor.rfc,
    nombre: c.emisor.nombre
  })).map((e: any) => JSON.stringify(e)))].map((e: any) => JSON.parse(e));

  const handleSubmit = () => {
    if (!formData.email || !formData.nombre) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }

    if (editingUser) {
      onUpdateUser(editingUser.email, formData);
    } else {
      if (!formData.password) {
        alert('La contraseña es requerida para nuevos usuarios');
        return;
      }
      onAddUser(formData);
    }

    setShowModal(false);
    setEditingUser(null);
    setFormData({ email: '', nombre: '', password: '', role: 'proveedor', empresa: '', proveedorAsignado: '' });
  };

  const handleEdit = (user: any) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      nombre: user.nombre,
      password: '',
      role: user.role,
      empresa: user.empresa || '',
      proveedorAsignado: user.proveedorAsignado || ''
    });
    setShowModal(true);
  };

  const handleDelete = (email: string) => {
    if (email === currentUser.email) {
      alert('No puedes eliminar tu propio usuario');
      return;
    }
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      onDeleteUser(email);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Gestión de Usuarios ({usuarios.length})
        </h3>
        <button
          onClick={() => {
            setEditingUser(null);
            setFormData({ email: '', nombre: '', password: '', role: 'proveedor', empresa: '', proveedorAsignado: '' });
            setShowModal(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm"
        >
          <UserPlus className="w-4 h-4" />
          Nuevo Usuario
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b-2 border-gray-200">
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Email</th>
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Nombre</th>
              <th className="text-center py-3 px-3 font-semibold text-gray-700">Rol</th>
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Empresa</th>
              <th className="text-left py-3 px-3 font-semibold text-gray-700">Proveedor Asignado</th>
              <th className="text-center py-3 px-3 font-semibold text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario: any, idx: number) => (
              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-3">{usuario.email}</td>
                <td className="py-3 px-3 font-semibold">{usuario.nombre}</td>
                <td className="py-3 px-3 text-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    usuario.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {usuario.role === 'admin' ? 'Administrador' : 'Proveedor'}
                  </span>
                </td>
                <td className="py-3 px-3 text-xs font-mono text-gray-600">
                  {usuario.empresa || '-'}
                </td>
                <td className="py-3 px-3 text-xs font-mono text-gray-600">
                  {usuario.proveedorAsignado || '-'}
                </td>
                <td className="py-3 px-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleEdit(usuario)}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {usuario.email !== 'admin@cfdi.com' && usuario.email !== currentUser.email && (
                      <button
                        onClick={() => handleDelete(usuario.email)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full">
            <div className="bg-blue-600 text-white p-4 flex items-center justify-between rounded-t-lg">
              <h3 className="text-xl font-bold">
                {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
              </h3>
              <button onClick={() => setShowModal(false)} className="hover:bg-blue-700 p-1 rounded">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  disabled={!!editingUser}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="usuario@ejemplo.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre
                </label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Nombre completo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {editingUser ? 'Nueva Contraseña (opcional)' : 'Contraseña'}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder={editingUser ? 'Dejar en blanco para no cambiar' : 'Contraseña'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rol
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="proveedor">Proveedor</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>

              {formData.role === 'proveedor' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Empresa
                    </label>
                    <select
                      value={formData.empresa}
                      onChange={(e) => setFormData({...formData, empresa: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="">Seleccionar empresa...</option>
                      {emisoresUnicos.map((emisor: any, idx: number) => (
                        <option key={idx} value={emisor.rfc}>
                          {emisor.rfc} - {emisor.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Proveedor Asignado
                    </label>
                    <select
                      value={formData.proveedorAsignado}
                      onChange={(e) => setFormData({...formData, proveedorAsignado: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="">Seleccionar proveedor...</option>
                      {emisoresUnicos.map((emisor: any, idx: number) => (
                        <option key={idx} value={emisor.rfc}>
                          {emisor.rfc} - {emisor.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className="flex gap-2 pt-4">
                <button
                  onClick={handleSubmit}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {editingUser ? 'Actualizar' : 'Crear'}
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ModalDetalle = ({ cfdi, onClose }: any) => {
  if (!cfdi) return null;

  const exportDetalleCSV = () => {
    const headers = ['Cantidad', 'Unidad', 'Descripción', 'Valor Unitario', 'Importe'];
    const rows = cfdi.conceptos.map((c: any) => [
      c.cantidad,
      c.unidad,
      `"${c.descripcion}"`,
      c.valorUnitario,
      c.importe
    ]);
    const csvContent = [headers.join(','), ...rows.map((row: any) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `detalle_${cfdi.folio}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="bg-blue-600 text-white p-4 flex items-center justify-between">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6" />
            Detalle de CFDI - Folio {cfdi.folio}
          </h3>
          <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-lg">
            <div>
              <p className="text-sm text-gray-600">UUID</p>
              <p className="font-mono text-xs">{cfdi.uuid}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Fecha</p>
              <p className="font-semibold">{new Date(cfdi.fecha).toLocaleDateString('es-MX')}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Emisor</p>
              <p className="font-semibold">{cfdi.emisor.nombre}</p>
              <p className="text-xs text-gray-500">{cfdi.emisor.rfc}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Receptor</p>
              <p className="font-semibold">{cfdi.receptor.nombre}</p>
              <p className="text-xs text-gray-500">{cfdi.receptor.rfc}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Usuario</p>
              <p className="font-semibold">{cfdi.usuarioNombre || cfdi.usuario}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total</p>
              <p className="font-bold text-xl text-blue-600">${formatCurrency(cfdi.total)}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold">Conceptos ({cfdi.conceptos.length})</h4>
            <button
              onClick={exportDetalleCSV}
              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2 text-sm"
            >
              <Download className="w-4 h-4" />
              Exportar CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left py-2 px-3 font-semibold">Descripción</th>
                  <th className="text-right py-2 px-3 font-semibold">Cantidad</th>
                  <th className="text-center py-2 px-3 font-semibold">Unidad</th>
                  <th className="text-right py-2 px-3 font-semibold">V. Unitario</th>
                  <th className="text-right py-2 px-3 font-semibold">Importe</th>
                </tr>
              </thead>
              <tbody>
                {cfdi.conceptos.map((concepto: any, idx: number) => (
                  <tr key={idx} className="border-b">
                    <td className="py-2 px-3">{concepto.descripcion}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(concepto.cantidad)}</td>
                    <td className="py-2 px-3 text-center">{concepto.unidad}</td>
                    <td className="py-2 px-3 text-right">${formatCurrency(concepto.valorUnitario)}</td>
                    <td className="py-2 px-3 text-right font-semibold">${formatCurrency(concepto.importe)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-bold">
                  <td colSpan={4} className="py-3 px-3 text-right">Total:</td>
                  <td className="py-3 px-3 text-right text-blue-600">${formatCurrency(cfdi.total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [cfdis, setCfdis] = useState<any[]>([]);
  const [usuarios, setUsuarios] = useState<any[]>([
    { email: 'admin@cfdi.com', nombre: 'Administrador', password: 'admin123', role: 'admin' }
  ]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCFDI, setSelectedCFDI] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      try {
        const cfdisResult = await (window as any).storage.get('cfdis');
        if (cfdisResult) {
          setCfdis(JSON.parse(cfdisResult.value));
        }
      } catch (error) {
        console.log('No hay CFDIs guardados');
        setCfdis([]);
      }

      try {
        const usuariosResult = await (window as any).storage.get('usuarios');
        if (usuariosResult) {
          setUsuarios(JSON.parse(usuariosResult.value));
        }
      } catch (error) {
        console.log('Usando usuarios por defecto');
      }
    }
    loadData();
  }, [user]);

  const handleLogin = (userData: any) => {
    const foundUser = usuarios.find(u => 
      (u.email === userData.email || u.email === userData.email.toLowerCase()) && 
      u.password === userData.password
    );
    
    if (foundUser) {
      setUser(foundUser);
    } else {
      setUser(userData);
    }
  };

  const handleUpload = async (cfdiData: any) => {
    const exists = cfdis.find((c: any) => c.uuid === cfdiData.uuid);
    if (exists) {
      alert('Este CFDI ya existe en el sistema');
      return;
    }
    const newCfdis = [...cfdis, cfdiData];
    setCfdis(newCfdis);
    try {
      await (window as any).storage.set('cfdis', JSON.stringify(newCfdis));
    } catch (error) {
      console.log('Error guardando:', error);
    }
  };

  const handleUpdateEstatus = async (uuid: string, nuevoEstatus: string) => {
    const updated = cfdis.map((c: any) => c.uuid === uuid ? {...c, estatus: nuevoEstatus} : c);
    setCfdis(updated);
    try {
      await (window as any).storage.set('cfdis', JSON.stringify(updated));
    } catch (error) {
      console.log('Error actualizando:', error);
    }
  };

  const handleAddUser = async (userData: any) => {
    const exists = usuarios.find(u => u.email === userData.email);
    if (exists) {
      alert('Este usuario ya existe');
      return;
    }
    const newUsuarios = [...usuarios, userData];
    setUsuarios(newUsuarios);
    try {
      await (window as any).storage.set('usuarios', JSON.stringify(newUsuarios));
    } catch (error) {
      console.log('Error guardando:', error);
    }
  };

  const handleUpdateUser = async (email: string, userData: any) => {
    const updated = usuarios.map((u: any) => {
      if (u.email === email) {
        return {
          ...u,
          nombre: userData.nombre,
          role: userData.role,
          empresa: userData.empresa || '',
          proveedorAsignado: userData.proveedorAsignado || '',
          ...(userData.password && { password: userData.password })
        };
      }
      return u;
    });
    setUsuarios(updated);
    try {
      await (window as any).storage.set('usuarios', JSON.stringify(updated));
    } catch (error) {
      console.log('Error actualizando:', error);
    }
  };

  const handleDeleteUser = async (email: string) => {
    const updated = usuarios.filter((u: any) => u.email !== email);
    setUsuarios(updated);
    try {
      await (window as any).storage.set('usuarios', JSON.stringify(updated));
    } catch (error) {
      console.log('Error eliminando:', error);
    }
  };

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const filteredCfdis = user.role === 'admin' 
    ? cfdis 
    : cfdis.filter((c: any) => {
        // Si el usuario es proveedor, filtrar por empresa o proveedor asignado
        if (user.empresa || user.proveedorAsignado) {
          return c.emisor.rfc === user.empresa || c.emisor.rfc === user.proveedorAsignado;
        }
        // Fallback: filtrar por email del usuario (comportamiento anterior)
        return c.usuario === user.email;
      });

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-8 h-8 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-800">Portal CFDI México</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">{user.nombre}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
              }`}>
                {user.role === 'admin' ? 'Admin' : 'Proveedor'}
              </span>
              <button
                onClick={() => setUser(null)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Salir
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-lg transition whitespace-nowrap ${
              activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <Home className="w-4 h-4 inline mr-2" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 rounded-lg transition whitespace-nowrap ${
              activeTab === 'upload' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <Upload className="w-4 h-4 inline mr-2" />
            Cargar XML
          </button>
          <button
            onClick={() => setActiveTab('registros')}
            className={`px-4 py-2 rounded-lg transition whitespace-nowrap ${
              activeTab === 'registros' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <FileBarChart className="w-4 h-4 inline mr-2" />
            Registros
          </button>
          <button
            onClick={() => setActiveTab('productos')}
            className={`px-4 py-2 rounded-lg transition whitespace-nowrap ${
              activeTab === 'productos' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            <Package className="w-4 h-4 inline mr-2" />
            Productos
          </button>
          {user.role === 'admin' && (
            <button
              onClick={() => setActiveTab('usuarios')}
              className={`px-4 py-2 rounded-lg transition whitespace-nowrap ${
                activeTab === 'usuarios' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Usuarios
            </button>
          )}
        </div>

        {activeTab === 'dashboard' && <Dashboard cfdis={filteredCfdis} user={user} />}
        {activeTab === 'upload' && <FileUploader onUpload={handleUpload} user={user} />}
        {activeTab === 'registros' && (
          <RegistrosCompletos 
            cfdis={filteredCfdis} 
            onUpdateEstatus={handleUpdateEstatus} 
            user={user}
            onViewDetails={setSelectedCFDI}
          />
        )}
        {activeTab === 'productos' && <DetalleProductos cfdis={filteredCfdis} />}
        {activeTab === 'usuarios' && user.role === 'admin' && (
          <GestionUsuarios 
            usuarios={usuarios}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
            currentUser={user}
            cfdis={cfdis}
          />
        )}
      </div>

      {selectedCFDI && (
        <ModalDetalle cfdi={selectedCFDI} onClose={() => setSelectedCFDI(null)} />
      )}
    </div>
  );
}
