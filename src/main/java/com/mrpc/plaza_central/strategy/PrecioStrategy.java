package com.mrpc.plaza_central.strategy;

import com.mrpc.plaza_central.model.Producto;
import com.mrpc.plaza_central.model.Feriado;

public interface PrecioStrategy {
    Double calcularPrecioFinal(Producto producto, Feriado feriado);
}