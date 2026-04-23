package com.mrpc.plaza_central.strategy;

import com.mrpc.plaza_central.model.Producto;
import com.mrpc.plaza_central.model.Feriado;
import org.springframework.stereotype.Component;

@Component("precioNormal")
public class PrecioNormalStrategy implements PrecioStrategy {
    @Override
    public Double calcularPrecioFinal(Producto producto, Feriado feriado) {
        return producto.getPrecioBase();
    }
}