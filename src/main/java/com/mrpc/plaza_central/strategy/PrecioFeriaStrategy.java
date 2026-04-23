package com.mrpc.plaza_central.strategy;

import com.mrpc.plaza_central.model.Producto;
import com.mrpc.plaza_central.model.Feriado;
import org.springframework.stereotype.Component;

@Component("precioFeria")
public class PrecioFeriaStrategy implements PrecioStrategy {
    @Override
    public Double calcularPrecioFinal(Producto producto, Feriado feriado) {
        // Verifica si el producto acepta rebajas y si existe un feriado con descuento configurado
        if (producto.getAplicaFeria() && feriado != null && feriado.getPorcentajeDescuento() > 0) {
            return producto.getPrecioBase() - (producto.getPrecioBase() * (feriado.getPorcentajeDescuento() / 100));
        }
        return producto.getPrecioBase();
    }
}