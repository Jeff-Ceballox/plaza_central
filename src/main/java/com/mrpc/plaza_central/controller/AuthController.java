package com.mrpc.plaza_central.controller;

import com.mrpc.plaza_central.model.Usuario;
import com.mrpc.plaza_central.repository.UsuarioRepository;
import com.mrpc.plaza_central.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Usuario credenciales) {
        Optional<Usuario> usuario = usuarioRepository.findByUsernameAndPassword(
            credenciales.getUsername(), 
            credenciales.getPassword()
        );

        if(usuario.isPresent()) {
            return ResponseEntity.ok(usuario.get()); 
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Credenciales incorrectas");
        }
    }
}