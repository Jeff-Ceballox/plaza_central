package com.mrpc.plaza_central.controller;

import com.mrpc.plaza_central.model.Feriado;
import com.mrpc.plaza_central.service.FeriadoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/feriados")
@CrossOrigin(origins = "*")
public class FeriadoController {
    @Autowired
    private FeriadoService service;

    @GetMapping
    public List<Feriado> listar() { return service.listar(); }

    @PostMapping
    public Feriado guardar(@RequestBody Feriado feriado) { return service.guardar(feriado); }
}