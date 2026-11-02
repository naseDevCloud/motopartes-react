import React, { useState, useEffect } from 'react';
import { FaClock, FaEdit, FaSave, FaTimes, FaCheckCircle, FaTimesCircle, FaCoffee } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { adminApi } from '../../services/adminApi';
import AdminLayout from './AdminLayout';
import Spinner from '../ui/Spinner';

const StoreScheduleManager = () => {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingDay, setEditingDay] = useState(null);
    const [savingDay, setSavingDay] = useState(null);
    const [formData, setFormData] = useState({
        is_open: true,
        opening_time: '08:00',
        closing_time: '18:00',
        has_break: false,
        break_start: '12:00',
        break_end: '13:00',
    });

    useEffect(() => {
        loadSchedules();
    }, []);

    const loadSchedules = async () => {
        try {
            setLoading(true);
            const data = await adminApi.getStoreSchedule();
            setSchedules(data.schedules || []);
        } catch (err) {
            toast.error('Error al cargar los horarios');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (schedule) => {
        setEditingDay(schedule.id);
        setFormData({
            is_open: schedule.is_open,
            opening_time: schedule.opening_time ? schedule.opening_time.slice(0, 5) : '08:00',
            closing_time: schedule.closing_time ? schedule.closing_time.slice(0, 5) : '18:00',
            has_break: schedule.has_break || false,
            break_start: schedule.break_start ? schedule.break_start.slice(0, 5) : '12:00',
            break_end: schedule.break_end ? schedule.break_end.slice(0, 5) : '13:00',
        });
    };

    const handleSave = async (scheduleId) => {
        try {
            setSavingDay(scheduleId);
            const schedule = schedules.find(s => s.id === scheduleId);
            
            await adminApi.updateStoreSchedule(scheduleId, formData);
            
            toast.success(`✅ Horario de ${schedule.day_name} actualizado correctamente`, {
                autoClose: 3000,
            });
            
            setEditingDay(null);
            setSavingDay(null);
            loadSchedules();
        } catch (err) {
            toast.error(`❌ ${err.message || 'Error al guardar el horario'}`);
            console.error(err);
            setSavingDay(null);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    if (loading) {
        return (
            <AdminLayout>
                <Spinner loading={loading} />
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="dash-header">
                <h1>Configuración de Horarios</h1>
                <p style={{fontWeight: '600', fontSize: '0.9rem', margin: 0 }}>
                    Define los días y horas de atención de tu tienda.
                </p>
            </div>

            <div className="schedule-grid">
                {schedules.map(schedule => (
                    <div 
                        key={schedule.id} 
                        className={`schedule-card ${!schedule.is_open ? 'closed' : ''} ${editingDay === schedule.id ? 'editing' : ''}`}
                    >
                        <div className="schedule-card-header">
                            <h3>{schedule.day_name}</h3>
                            {schedule.is_open ? (
                                <FaCheckCircle className="icon-open" />
                            ) : (
                                <FaTimesCircle className="icon-closed" />
                            )}
                        </div>

                        {editingDay === schedule.id ? (
                            <div className="schedule-edit">
                                {/* Toggle abierto/cerrado */}
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="is_open"
                                        checked={formData.is_open}
                                        onChange={handleChange}
                                    />
                                    <span>Tienda abierta</span>
                                </label>

                                {formData.is_open && (
                                    <>
                                        {/* Horarios de apertura/cierre */}
                                        <div className="time-inputs">
                                            <div className="time-group">
                                                <label>Apertura:</label>
                                                <input
                                                    type="time"
                                                    name="opening_time"
                                                    value={formData.opening_time}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="time-group">
                                                <label>Cierre:</label>
                                                <input
                                                    type="time"
                                                    name="closing_time"
                                                    value={formData.closing_time}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>

                                        {/* Toggle descanso */}
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                name="has_break"
                                                checked={formData.has_break}
                                                onChange={handleChange}
                                            />
                                            <span>
                                                <FaCoffee style={{ marginRight: '5px' }} />
                                                Tiene horario de descanso
                                            </span>
                                        </label>

                                        {formData.has_break && (
                                            <div className="time-inputs break-inputs">
                                                <div className="time-group">
                                                    <label>Inicio descanso:</label>
                                                    <input
                                                        type="time"
                                                        name="break_start"
                                                        value={formData.break_start}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className="time-group">
                                                    <label>Fin descanso:</label>
                                                    <input
                                                        type="time"
                                                        name="break_end"
                                                        value={formData.break_end}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* Botones de acción */}
                                <div className="button-group">
                                    <button
                                        className="btn-accion btn-guardar-horario"
                                        onClick={() => handleSave(schedule.id)}
                                        disabled={savingDay === schedule.id}
                                    >
                                        <FaSave />
                                        {savingDay === schedule.id ? 'Guardando...' : 'Guardar'}
                                    </button>
                                    <button
                                        className="btn-accion btn-cancelar-horario"
                                        onClick={() => setEditingDay(null)}
                                    >
                                        <FaTimes /> Cancelar
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="schedule-display">
                                {schedule.is_open ? (
                                    <>
                                        <p className="schedule-time">
                                            <FaClock style={{ marginRight: '8px' }} />
                                            {schedule.opening_time?.slice(0, 5)} - {schedule.closing_time?.slice(0, 5)}
                                        </p>
                                        {schedule.has_break && (
                                            <p className="break-time">
                                                <FaCoffee style={{ marginRight: '8px' }} />
                                                Descanso: {schedule.break_start?.slice(0, 5)} - {schedule.break_end?.slice(0, 5)}
                                            </p>
                                        )}
                                        <span className="estado-badge badge-open">Abierto</span>
                                    </>
                                ) : (
                                    <span className="estado-badge badge-closed">Cerrado</span>
                                )}

                                <button
                                    className="btn-accion btn-editar-horario"
                                    onClick={() => handleEdit(schedule)}
                                >
                                    <FaEdit /> Editar
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Mensaje informativo */}
            <div className="schedule-info">
                <p>
                    💡 <strong>Tip:</strong> Los horarios configurados aquí se mostrarán automáticamente 
                    en la página del carrito para informar a tus clientes.
                </p>
            </div>
        </AdminLayout>
    );
};

export default StoreScheduleManager;