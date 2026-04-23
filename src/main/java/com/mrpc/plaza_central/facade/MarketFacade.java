package com.mrpc.plaza_central.facade;

import com.mrpc.plaza_central.model.Producto;
import com.mrpc.plaza_central.model.Feriado;
import com.mrpc.plaza_central.service.ProductoService;
import com.mrpc.plaza_central.repository.FeriadoRepository;
import com.mrpc.plaza_central.strategy.PrecioStrategy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class MarketFacade {

    @Autowired private ProductoService productoService;
    @Autowired private FeriadoRepository feriadoRepository;

    @Autowired @Qualifier("precioNormal") private PrecioStrategy precioNormal;
    @Autowired @Qualifier("precioFeria") private PrecioStrategy precioFeria;

    public Producto registrarNuevoProducto(Producto producto) { return productoService.guardarProducto(producto); }
    public List<Producto> obtenerInventario() { return productoService.obtenerTodos(); }
    public void darDeBajaProducto(Long idProducto) { productoService.eliminarProducto(idProducto); }

    // El facade ahora recibe el ID del Feriado
    public Double consultarPrecioVenta(Long idProducto, Long idFeriado) {
        Producto producto = productoService.obtenerPorId(idProducto);
        
        // Si hay un feriado seleccionado (ID mayor a 0), buscamos sus datos y aplicamos feria
        if (idFeriado != null && idFeriado > 0) {
            Feriado feriado = feriadoRepository.findById(idFeriado).orElse(null);
            return precioFeria.calcularPrecioFinal(producto, feriado);
        }
        // Si no hay feriado, cobramos el precio normal
        return precioNormal.calcularPrecioFinal(producto, null);
    }
}