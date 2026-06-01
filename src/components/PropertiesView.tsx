import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Building, MapPin, Tag, User, HelpCircle, 
  Plus, Edit, Trash, LayoutGrid, CheckCircle, Search, RefreshCw, Layers
} from 'lucide-react';
import { Property, Unit, PropertyType, UnitStatus } from '../types.js';

interface PropertiesViewProps {
  selectedPropertyId: string | null;
  setSelectedPropertyId: (id: string | null) => void;
  openUnitRegistration: (selectedPropertyId: string) => void;
}

export const PropertiesView: React.FC<PropertiesViewProps> = ({
  selectedPropertyId,
  setSelectedPropertyId,
  openUnitRegistration
}) => {
  const { 
    properties, units, tenants, addProperty, editProperty, currentRole, language, t 
  } = useApp();

  // Selected Property Context
  const selectedProperty = properties.find(p => p.id === selectedPropertyId);
  const propertyUnits = units.filter(u => u.propertyId === selectedPropertyId);

  // Search/Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState<string>('All');

  // Modals state
  const [showAddPropModal, setShowAddPropModal] = useState(false);
  const [showEditPropModal, setShowEditPropModal] = useState(false);
  
  // Form fields
  const [propName, setPropName] = useState('');
  const [propLocation, setPropLocation] = useState('');
  const [propType, setPropType] = useState<PropertyType>('Apartment');
  const [propOwner, setPropOwner] = useState('');
  const [propNotes, setPropNotes] = useState('');

  // Handle Add Property
  const handleCreateProp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propName || !propLocation || !propOwner) return;
    
    await addProperty({
      name: propName,
      location: propLocation,
      type: propType,
      owner: propOwner,
      notes: propNotes
    });

    // Reset
    setPropName('');
    setPropLocation('');
    setPropType('Apartment');
    setPropOwner('');
    setPropNotes('');
    setShowAddPropModal(false);
  };

  // Handle Edit Property Submit
  const handleEditPropSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPropertyId || !propName || !propLocation) return;
    await editProperty(selectedPropertyId, {
      name: propName,
      location: propLocation,
      type: propType,
      owner: propOwner,
      notes: propNotes
    });
    setShowEditPropModal(false);
  };

  // Trigger Edit Form Pre-populate
  const triggerEditModal = () => {
    if (!selectedProperty) return;
    setPropName(selectedProperty.name);
    setPropLocation(selectedProperty.location);
    setPropType(selectedProperty.type);
    setPropOwner(selectedProperty.owner);
    setPropNotes(selectedProperty.notes || '');
    setShowEditPropModal(true);
  };

  // Filter properties
  const filteredProperties = properties.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = propertyTypeFilter === 'All' || p.type === propertyTypeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      
      {/* Header operations */}
      {!selectedPropertyId ? (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-left">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building className="h-5.5 w-5.5 text-emerald-600" />
              <span>{t('properties')} ({properties.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {language === 'so' ? 'Maamul dhismayaasha iyo qaybaha guryaha ee hoos yimaada.' : 'Register and manage primary rental properties and units in Somalia.'}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowAddPropModal(true)}
              id="add-property-trigger"
              className="w-full sm:w-auto py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="h-4.5 w-4.5" />
              <span>{t('addPropertyTitle')}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSelectedPropertyId(null)}
            className="text-xs font-bold text-slate-500 hover:text-emerald-650 cursor-pointer flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl transition"
          >
            ← {language === 'so' ? 'Kaga noqo Dhismayaasha' : 'Back to Properties'}
          </button>
          <span className="text-slate-400">/</span>
          <span className="text-xs text-slate-650 font-black dark:text-white truncate max-w-[200px]" id="prop-slug">{selectedProperty?.name}</span>
        </div>
      )}

      {/* Main Roster List */}
      {!selectedPropertyId ? (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="prop-search-input"
                type="text"
                placeholder={language === 'so' ? 'Ku raadi magac ama goobta...' : 'Search property by name or district...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50/50 dark:bg-slate-950 pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                id="prop-type-filter"
                value={propertyTypeFilter}
                onChange={(e) => setPropertyTypeFilter(e.target.value)}
                className="bg-slate-50/50 dark:bg-slate-950 px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-300 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">{language === 'so' ? 'Noocyada Dhammaan' : 'All Types'}</option>
                <option value="Apartment">{t('Apartment')}</option>
                <option value="House">{t('House')}</option>
                <option value="Shop">{t('Shop')}</option>
                <option value="Compound">{t('Compound')}</option>
                <option value="Office">{t('Office')}</option>
              </select>
            </div>
          </div>

          {/* Grid Layout of Properties */}
          {filteredProperties.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 text-center py-12 px-4 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs">
              <Building className="h-10 w-10 text-slate-350 mx-auto mb-2.5" />
              <h3 className="text-sm font-bold text-slate-805 dark:text-white">
                {language === 'so' ? 'Ma jiro dhismo la helay' : 'No properties registered'}
              </h3>
              <p className="text-xs text-slate-450 dark:text-slate-550 max-w-sm mx-auto mt-1">
                {language === 'so' ? 'Fadlan ku dar dhismahaagii kuugu horeeyay nidaamka si aad qaybaha iyo kiradooda u diiwaan geliso.' : 'Get started by registering a residential building, boutique showroom, or villa estate compound.'}
              </p>
              <button
                onClick={() => setShowAddPropModal(true)}
                className="mt-4 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl"
              >
                {t('addPropertyTitle')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProperties.map(property => {
                const associatedUnits = units.filter(u => u.propertyId === property.id);
                const occupiedCount = associatedUnits.filter(u => u.status === 'Occupied').length;
                const vacantCount = associatedUnits.filter(u => u.status === 'Vacant').length;
                const percentOccupied = associatedUnits.length > 0 
                  ? Math.round((occupiedCount / associatedUnits.length) * 100) 
                  : 0;
                
                return (
                  <div 
                    key={property.id} 
                    id={`prop-card-${property.id}`}
                    className="bg-white dark:bg-slate-900 border border-slate-150/70 dark:border-slate-800/80 rounded-2xl shadow-xs hover:shadow-md transition-all duration-150 flex flex-col justify-between"
                  >
                    <div className="p-5 space-y-3">
                      <div className="flex items-start justify-between">
                        <span className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-xl shrink-0">
                          <Building className="h-5 w-5" />
                        </span>
                        
                        <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-extrabold uppercase px-2.5 py-1 rounded-full">
                          {t(property.type)}
                        </span>
                      </div>

                      <div className="text-left space-y-1">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">{property.name}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">{property.location}</span>
                        </p>
                      </div>

                      {/* Units summary progress ring representation */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-850 space-y-1.5 text-left">
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                          <span>{language === 'so' ? 'Qaybaha (Units)' : 'Units occupancy'}</span>
                          <span className="text-slate-700 dark:text-slate-300 font-black">{occupiedCount} / {associatedUnits.length}</span>
                        </div>
                        
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                            style={{ width: `${percentOccupied}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-55 dark:bg-slate-950/40 p-4 border-t border-slate-100 dark:border-slate-850/60 rounded-b-2xl flex items-center justify-between">
                      <div className="text-left">
                        <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'so' ? 'Wadaajiyaha' : 'Owner'}</span>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-300 truncate max-w-[120px]">{property.owner}</h4>
                      </div>

                      <button
                        onClick={() => setSelectedPropertyId(property.id)}
                        className="py-1.5 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase rounded-lg active:scale-95 transition cursor-pointer"
                      >
                        {language === 'so' ? 'Maamul' : 'Manage'} &rarr;
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Property details with units sub-list */
        <div className="space-y-6 text-left">
          
          {/* Property Stats Header */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm grid grid-cols-1 md:grid-cols-3 gap-5 relative">
            <div className="space-y-2 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-850 pb-4 md:pb-0 md:pr-4">
              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 font-extrabold uppercase px-2.5 py-1 rounded-full">
                {t(selectedProperty!.type)}
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white" id="prop-head-name">{selectedProperty!.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bold flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{selectedProperty!.location}</span>
              </p>
            </div>

            <div className="space-y-1.5 md:pl-4 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-850 pb-4 md:pb-0 md:pr-4 text-xs font-semibold">
              <p className="text-slate-400 uppercase text-[9px] font-bold">{t('owner')}</p>
              <h4 className="text-[13px] font-black text-slate-805 dark:text-white">{selectedProperty!.owner}</h4>
              <p className="text-slate-400 uppercase text-[9px] font-bold mt-1.5">{language === 'so' ? 'Diiwaangelinta' : 'Created Date'}</p>
              <h4 className="text-slate-500 dark:text-slate-400">{new Date(selectedProperty!.createdAt).toLocaleDateString()}</h4>
            </div>

            <div className="space-y-1.5 md:pl-4 relative">
              <p className="text-slate-400 uppercase text-[9px] font-bold">{t('notes')}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                {selectedProperty!.notes || (language === 'so' ? 'Ma jiraan faahfaahin dheeraad ah.' : 'No notes written.')}
              </p>
              
              <div className="pt-2 flex gap-2">
                <button
                  onClick={triggerEditModal}
                  className="p-1 px-3 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950 text-[10px] text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-100 hover:text-emerald-700 dark:hover:text-emerald-400 flex items-center gap-1 cursor-pointer"
                >
                  <Edit className="h-3 w-3" />
                  <span>{language === 'so' ? 'Ka bedel' : 'Edit Info'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Units Sections */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-1.5">
                  <Layers className="h-4.5 w-4.5 text-emerald-600" />
                  <span>{language === 'so' ? 'Xiriirka Qaybaha Kirada' : 'Rental Units Registry'} ({propertyUnits.length})</span>
                </h3>
                <p className="text-[11px] text-slate-450 dark:text-slate-500 font-medium">{language === 'so' ? 'Qayb kasta waxaa lagu xiri karaa heshiis iyo kireeye.' : 'Rooms, showroom arcade bays, and villa compartments locked in this building.'}</p>
              </div>

              <button
                onClick={() => openUnitRegistration(selectedPropertyId)}
                id="add-unit-trigger"
                className="w-full sm:w-auto py-2.5 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span>{t('addUnitTitle')}</span>
              </button>
            </div>

            {propertyUnits.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 py-12 text-center rounded-2xl">
                <p className="text-xs text-slate-450">{language === 'so' ? 'Dhismahani weli ma hayo wax qayb ah.' : 'No units configured in this property yet.'}</p>
                <button
                  onClick={() => openUnitRegistration(selectedPropertyId)}
                  className="mt-3 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg"
                >
                  {language === 'so' ? 'Abuur Qayb Cusub' : 'Add First Unit'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {propertyUnits.map(unit => {
                  const tId = unit.tenantId;
                  const activeTenant = tId ? tenants.find(t => t.id === tId) : null;
                  return (
                    <div 
                      key={unit.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-4 rounded-2xl shadow-xs space-y-3 flex flex-col justify-between hover:shadow-sm"
                    >
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-base font-black text-slate-900 dark:text-white" id={`unit-num-${unit.id}`}>
                            {unit.unitNumber}
                          </span>
                          
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                            unit.status === 'Occupied' 
                              ? 'bg-emerald-50 dark:bg-emerald-955/20 text-emerald-805' 
                              : unit.status === 'Vacant' 
                              ? 'bg-blue-50 dark:bg-blue-955/20 text-blue-600' 
                              : unit.status === 'Reserved' 
                              ? 'bg-amber-50 dark:bg-amber-955/20 text-amber-550 text-amber-600'
                              : 'bg-rose-50 dark:bg-rose-955/20 text-rose-650'
                          }`}>
                            {t(unit.status)}
                          </span>
                        </div>

                        {/* Rent info */}
                        <div className="grid grid-cols-2 gap-2 text-xs border-y border-slate-100 dark:border-slate-850 py-2 font-semibold">
                          <div>
                            <p className="text-slate-400 text-[9px] uppercase tracking-wider">{t('rentAmount')}</p>
                            <p className="text-slate-850 dark:text-slate-205 font-bold">${unit.rentAmount}/mo</p>
                          </div>
                          <div>
                            <p className="text-slate-400 text-[9px] uppercase tracking-wider">{t('depositAmount')}</p>
                            <p className="text-slate-850 dark:text-slate-205 font-bold">${unit.depositAmount}</p>
                          </div>
                        </div>

                        {/* Tenant info */}
                        <div className="text-left text-xs space-y-1">
                          <p className="text-slate-400 text-[9px] uppercase tracking-wider font-bold">{t('tenantName')}</p>
                          {activeTenant ? (
                            <div className="space-y-0.5">
                              <h5 className="font-bold text-slate-900 dark:text-white truncate">{activeTenant.name}</h5>
                              <p className="text-[10px] text-slate-400 font-semibold">{activeTenant.phone}</p>
                            </div>
                          ) : (
                            <span className="text-slate-450 italic text-[11px] font-medium">{language === 'so' ? 'Bilaa Kireeye' : 'No Tenant Attached'}</span>
                          )}
                        </div>
                      </div>

                      {/* Card Action footer */}
                      {unit.status === 'Vacant' && (
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-850">
                          <span className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold block mb-2">{language === 'so' ? 'Waa bannaantahay qolkaan.' : 'Unit is vacant and ready for lease.'}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Property Modal */}
      {showAddPropModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-850 pb-2.5">
              {t('addPropertyTitle')}
            </h3>

            <form onSubmit={handleCreateProp} className="space-y-4 shadow-none">
              <div>
                <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('propertyName')}*</label>
                <input
                  id="modal-prop-name"
                  type="text"
                  required
                  placeholder="e.g. Bakaaro Heights"
                  value={propName}
                  onChange={(e) => setPropName(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950 dark:text-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('type')}</label>
                  <select
                    id="modal-prop-type"
                    value={propType}
                    onChange={(e) => setPropType(e.target.value as PropertyType)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-950 dark:text-white text-xs select-control focus:outline-none"
                  >
                    <option value="Apartment">{t('Apartment')}</option>
                    <option value="House">{t('House')}</option>
                    <option value="Shop">{t('Shop')}</option>
                    <option value="Compound">{t('Compound')}</option>
                    <option value="Office">{t('Office')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('location')}*</label>
                  <input
                    id="modal-prop-location"
                    type="text"
                    required
                    placeholder="e.g. Hodan District"
                    value={propLocation}
                    onChange={(e) => setPropLocation(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('owner')}*</label>
                <input
                  id="modal-prop-owner"
                  type="text"
                  required
                  placeholder="Xaaji Warsame Cali"
                  value={propOwner}
                  onChange={(e) => setPropOwner(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-750 dark:text-slate-300 uppercase tracking-wide">{t('notes')}</label>
                <textarea
                  id="modal-prop-notes"
                  rows={2}
                  placeholder="Solar backups, lift installed..."
                  value={propNotes}
                  onChange={(e) => setPropNotes(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowAddPropModal(false)}
                  className="py-2 px-4 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('cancelButton')}
                </button>
                <button
                  type="submit"
                  id="submit-add-property"
                  className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('saveButton')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Property Modal */}
      {showEditPropModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-850 pb-2.5">
              {language === 'so' ? 'Wax ka bedel Dhismaha' : 'Edit Property Details'}
            </h3>

            <form onSubmit={handleEditPropSubmit} className="space-y-4 shadow-none">
              <div>
                <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('propertyName')}*</label>
                <input
                  id="edit-prop-name"
                  type="text"
                  required
                  value={propName}
                  onChange={(e) => setPropName(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950 dark:text-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('type')}</label>
                  <select
                    id="edit-prop-type"
                    value={propType}
                    onChange={(e) => setPropType(e.target.value as PropertyType)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-950 dark:text-white text-xs select-control focus:outline-none"
                  >
                    <option value="Apartment">{t('Apartment')}</option>
                    <option value="House">{t('House')}</option>
                    <option value="Shop">{t('Shop')}</option>
                    <option value="Compound">{t('Compound')}</option>
                    <option value="Office">{t('Office')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('location')}*</label>
                  <input
                    id="edit-prop-location"
                    type="text"
                    required
                    value={propLocation}
                    onChange={(e) => setPropLocation(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-wide">{t('owner')}*</label>
                <input
                  id="edit-prop-owner"
                  type="text"
                  required
                  value={propOwner}
                  onChange={(e) => setPropOwner(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-750 dark:text-slate-300 uppercase tracking-wide">{t('notes')}</label>
                <textarea
                  id="edit-prop-notes"
                  rows={2}
                  value={propNotes}
                  onChange={(e) => setPropNotes(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-slate-850 rounded-xl bg-slate-55 dark:bg-slate-950 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowEditPropModal(false)}
                  className="py-2 px-4 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {t('cancelButton')}
                </button>
                <button
                  type="submit"
                  id="submit-edit-property"
                  className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  {language === 'so' ? 'Badal' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
