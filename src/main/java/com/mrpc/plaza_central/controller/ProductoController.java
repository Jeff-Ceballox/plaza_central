package com.mrpc.plaza_central.controller;

import com.mrpc.plaza_central.model.Producto;
import com.mrpc.plaza_central.facade.MarketFacade;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "*") 
public class ProductoController {

    @Autowired private MarketFacade marketFacade;

    @GetMapping
    public List<Producto> listarInventario() { return marketFacade.obtenerInventario(); }

    @PostMapping
    public Producto crearProducto(@RequestBody Producto producto) { return marketFacade.registrarNuevoProducto(producto); }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) { marketFacade.darDeBajaProducto(id); }

    // Endpoint actualizado: Recibe el ID del feriado (por defecto 0 si es un día normal)
    @GetMapping("/{id}/precio")
    public Double consultarPrecioFinal(@PathVariable Long id, @RequestParam(defaultValue = "0") Long feriadoId) {
        return marketFacade.consultarPrecioVenta(id, feriadoId);
    }
}